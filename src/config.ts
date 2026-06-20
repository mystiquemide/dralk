import { config as dotenv } from 'dotenv';
dotenv();

function required(key: string): string {
  const val = process.env[key];
  if (!val) {
    throw new Error(`Missing required env var: ${key}`);
  }
  return val;
}

export const config = {
  croo: {
    apiUrl: process.env.CROO_API_URL || 'https://api.croo.network',
    wsUrl: process.env.CROO_WS_URL || 'wss://api.croo.network/ws',
    rpcUrl: process.env.CROO_RPC_URL || 'https://mainnet.base.org',
    sdkKey: required('SDK_KEY'),
    walletPrivateKey: required('WALLET_PRIVATE_KEY'),
  },
  openai: {
    apiKey: required('OPENAI_API_KEY'),
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    timeout: parseInt(process.env.VERIFIER_TIMEOUT_MS || '120000', 10),
  },
  agent: {
    name: 'Dralk',
    description: 'Autonomous audit agent. Verifies agent output quality, detects hallucinations and fabricated sources. Writes tamper-proof attestations on-chain.',
    slaWindow: parseInt(process.env.SLA_WINDOW_SECONDS || '120', 10),
  },
} as const;
