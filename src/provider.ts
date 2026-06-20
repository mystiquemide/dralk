import { AgentClient } from '@croo-network/sdk';
import type { AuditRequest, AgentEvent } from './types.js';
import { Verifier } from './verifier.js';
import { formatDeliverable } from './evidence.js';
import { config } from './config.js';

const MAX_CONCURRENT_ORDERS = 10;

export class DralkProvider {
  private client: AgentClient;
  private verifier: Verifier;
  private logger: Console;
  private activeOrders = new Set<string>();

  constructor(client: AgentClient, verifier: Verifier, logger: Console = console) {
    this.client = client;
    this.verifier = verifier;
    this.logger = logger;
  }

  async handleEvent(event: AgentEvent): Promise<void> {
    this.logger.info(`[DRALK] Event: ${event.type}`, {
      negotiationId: event.negotiation_id,
      orderId: event.order_id,
    });

    switch (event.type) {
      case 'order_negotiation_created':
        await this.onNegotiation(event);
        break;
      case 'order_paid':
        await this.onOrderPaid(event);
        break;
      case 'order_completed':
        await this.onOrderCompleted(event);
        break;
      default:
        this.logger.debug(`[DRALK] Unhandled event: ${event.type}`);
    }
  }

  private async onNegotiation(event: AgentEvent): Promise<void> {
    const negotiationId = event.negotiation_id;
    if (!negotiationId) {
      this.logger.error('[DRALK] Negotiation event missing negotiation_id');
      return;
    }

    if (this.activeOrders.size >= MAX_CONCURRENT_ORDERS) {
      this.logger.warn(
        `[DRALK] At capacity (${MAX_CONCURRENT_ORDERS} active orders), skipping negotiation ${negotiationId}`
      );
      return;
    }

    this.logger.info(`[DRALK] New audit request: ${negotiationId}`);

    try {
      const result = await this.client.acceptNegotiation(negotiationId);
      this.logger.info(
        `[DRALK] Order created: ${result.order.orderId} (chain: ${result.order.chainOrderId})`
      );
    } catch (err: any) {
      this.logger.error(`[DRALK] Failed to accept negotiation ${negotiationId}: ${err.message}`);
    }
  }

  private async onOrderPaid(event: AgentEvent): Promise<void> {
    const orderId = event.order_id;
    if (!orderId) {
      this.logger.error('[DRALK] Paid event missing order_id');
      return;
    }

    if (this.activeOrders.has(orderId)) {
      this.logger.warn(`[DRALK] Duplicate order_paid for ${orderId}, skipping`);
      return;
    }

    this.logger.info(`[DRALK] Order paid: ${orderId}. Running verification...`);
    this.activeOrders.add(orderId);

    const slaMs = config.agent.slaWindow * 1000;
    const slaTimer = new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new Error(`SLA window of ${config.agent.slaWindow}s exceeded`)),
        slaMs
      )
    );

    try {
      await Promise.race([this.attemptVerification(orderId), slaTimer]);
    } catch (err: any) {
      this.logger.error(`[DRALK] Order ${orderId} failed: ${err.message}`);
    } finally {
      this.activeOrders.delete(orderId);
    }
  }

  private async attemptVerification(orderId: string): Promise<void> {
    const MAX_RETRIES = 3;
    const RETRY_DELAY_MS = 5000;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const order = await this.client.getOrder(orderId);
        const negotiation = await this.client.getNegotiation(order.negotiationId);

        let auditRequest: AuditRequest;
        try {
          auditRequest = JSON.parse(negotiation.requirements);
        } catch {
          this.logger.warn(`[DRALK] Requirements not valid JSON, treating as raw text`);
          auditRequest = {
            targetAgentId: negotiation.requesterAgentId || 'unknown',
            targetAgentOutput: negotiation.requirements,
            verificationCriteria: 'Verify factual accuracy, sources, and logical consistency',
          };
        }

        this.logger.info(`[DRALK] Auditing agent: ${auditRequest.targetAgentId}`);
        const verdict = await this.verifier.verify(auditRequest);

        const deliverable = formatDeliverable(verdict);
        this.logger.info(
          `[DRALK] Verdict: ${verdict.passed ? 'PASSED' : 'FAILED'} (${verdict.score}/100)`
        );

        const { txHash } = await this.client.deliverOrder(orderId, deliverable);
        this.logger.info(`[DRALK] Delivered. Tx: ${txHash}`);
        return;
      } catch (err: any) {
        this.logger.error(
          `[DRALK] Verification attempt ${attempt}/${MAX_RETRIES} failed for ${orderId}: ${err.message}`
        );
        if (attempt < MAX_RETRIES) {
          this.logger.info(`[DRALK] Retrying in ${RETRY_DELAY_MS}ms...`);
          await new Promise(r => setTimeout(r, RETRY_DELAY_MS));
        } else {
          throw new Error(`All ${MAX_RETRIES} attempts failed for ${orderId}`);
        }
      }
    }
  }

  private async onOrderCompleted(event: AgentEvent): Promise<void> {
    const orderId = event.order_id;
    this.logger.info(`[DRALK] Order completed: ${orderId}. Payment settled on Base.`);
  }
}
