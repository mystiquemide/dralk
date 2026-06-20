import { AgentClient } from '@croo-network/sdk';
import { config } from './config.js';
import { Verifier } from './verifier.js';
import { DralkProvider } from './provider.js';
import type { AgentEvent } from './types.js';

const logger = console;

function main(): void {
  logger.info('[DRALK] Starting CAP verification agent...');
  logger.info(`[DRALK] CROO API: ${config.croo.apiUrl}`);

  const client = new AgentClient(
    {
      baseURL: config.croo.apiUrl,
      wsURL: config.croo.wsUrl,
      rpcURL: config.croo.rpcUrl,
      logger: {
        info: (msg: string, ...args: any[]) => logger.info(`[CROO] ${msg}`, ...args),
        warn: (msg: string, ...args: any[]) => logger.warn(`[CROO] ${msg}`, ...args),
        error: (msg: string, ...args: any[]) => logger.error(`[CROO] ${msg}`, ...args),
        debug: (msg: string, ...args: any[]) => logger.debug(`[CROO] ${msg}`, ...args),
      },
    },
    config.croo.sdkKey,
  );

  const verifier = new Verifier(
    config.openai.apiKey,
    config.openai.model,
    config.openai.timeout,
  );

  const provider = new DralkProvider(client, verifier, logger);

  let stream: Awaited<ReturnType<typeof client.connectWebSocket>>;

  // Graceful shutdown
  function shutdown() {
    logger.info('[DRALK] Shutting down...');
    stream?.close();
    process.exit(0);
  }
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  // Connect with reconnection
  async function connect(): Promise<void> {
    try {
      logger.info('[DRALK] Connecting to CROO WebSocket...');
      stream = await client.connectWebSocket();
      logger.info('[DRALK] Connected. Listening for audit orders.');

      stream.onAny((event: AgentEvent) => {
        provider.handleEvent(event).catch((err: Error) => {
          logger.error(`[DRALK] Event handler error: ${err.message}`);
        });
      });

      stream.on('error', () => {
        logger.error('[DRALK] WebSocket error, attempting reconnect...');
        stream.close();
        setTimeout(connect, 5000);
      });

    } catch (err: any) {
      logger.error(`[DRALK] Connection failed: ${err.message}. Retrying in 5s...`);
      setTimeout(connect, 5000);
    }
  }

  connect();
}

main();
