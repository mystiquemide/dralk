import { describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import { DralkProvider } from './provider.js';
import type { AgentEvent } from './types.js';

// Create a mock AgentClient that records calls
function mockAgentClient(overrides: Record<string, any> = {}) {
  return {
    acceptNegotiation: mock.fn(async (id: string) => ({
      order: { orderId: 'order-1', chainOrderId: '0xchain1', negotiationId: id },
    })),
    getOrder: mock.fn(async (_id: string) => ({
      orderId: 'order-1',
      chainOrderId: '0xchain1',
      negotiationId: 'neg-1',
      requesterAgentId: 'agent-buyer',
      status: 'paid',
      price: '5000000',
    })),
    getNegotiation: mock.fn(async (_id: string) => ({
      negotiationId: 'neg-1',
      requesterAgentId: 'agent-buyer',
      requirements: JSON.stringify({
        targetAgentId: 'agent-seller',
        targetAgentOutput: 'Bitcoin was created in 2009 by Satoshi Nakamoto. It has a fixed supply of 21 million coins.',
        verificationCriteria: 'Verify factual accuracy of all claims',
      }),
    })),
    deliverOrder: mock.fn(async (_orderId: string, _deliverable: any) => ({
      txHash: '0xdeliver123',
    })),
    ...overrides,
  };
}

function mockVerifier(result: any = { passed: true, score: 100, findings: [], evidence: 'ok' }) {
  return {
    verify: mock.fn(async () => ({
      ...result,
      timestamp: '2026-07-01T00:00:00.000Z',
      evidenceHash: 'abc123',
    })),
  };
}

describe('DralkProvider', () => {
  describe('handleEvent', () => {
    it('routes negotiation_created to onNegotiation', async () => {
      const client = mockAgentClient();
      const verifier = mockVerifier();
      const logs: string[] = [];
      const logger = { info: (m: string) => logs.push(m), error: () => {}, warn: () => {}, debug: () => {} } as any;
      const provider = new DralkProvider(client as any, verifier as any, logger);

      const event: AgentEvent = {
        type: 'order_negotiation_created',
        negotiation_id: 'neg-1',
      };

      await provider.handleEvent(event);

      assert.ok(logs.some(l => l.includes('New audit request: neg-1')));
      assert.equal(client.acceptNegotiation.mock.callCount(), 1);
    });

    it('routes order_paid to onOrderPaid and runs verification', async () => {
      const client = mockAgentClient();
      const verifier = mockVerifier();
      const logs: string[] = [];
      const logger = { info: (m: string) => logs.push(m), error: () => {}, warn: () => {}, debug: () => {} } as any;
      const provider = new DralkProvider(client as any, verifier as any, logger);

      const event: AgentEvent = {
        type: 'order_paid',
        order_id: 'order-1',
      };

      await provider.handleEvent(event);

      assert.ok(logs.some(l => l.includes('Order paid')));
      assert.ok(logs.some(l => l.includes('Verdict')));
      assert.equal(verifier.verify.mock.callCount(), 1);
      assert.equal(client.deliverOrder.mock.callCount(), 1);
    });

    it('handles missing negotiation_id gracefully', async () => {
      const client = mockAgentClient();
      const verifier = mockVerifier();
      const errors: string[] = [];
      const logger = { info: () => {}, error: (m: string) => errors.push(m), warn: () => {}, debug: () => {} } as any;
      const provider = new DralkProvider(client as any, verifier as any, logger);

      const event: AgentEvent = {
        type: 'order_negotiation_created',
      };

      await provider.handleEvent(event);

      assert.ok(errors.some(e => e.includes('missing negotiation_id')));
      assert.equal(client.acceptNegotiation.mock.callCount(), 0);
    });

    it('handles missing order_id on paid event', async () => {
      const client = mockAgentClient();
      const verifier = mockVerifier();
      const errors: string[] = [];
      const logger = { info: () => {}, error: (m: string) => errors.push(m), warn: () => {}, debug: () => {} } as any;
      const provider = new DralkProvider(client as any, verifier as any, logger);

      const event: AgentEvent = {
        type: 'order_paid',
      };

      await provider.handleEvent(event);

      assert.ok(errors.some(e => e.includes('missing order_id')));
      assert.equal(verifier.verify.mock.callCount(), 0);
    });
  });
});
