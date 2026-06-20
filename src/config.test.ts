import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// Config validation via env vars is tested implicitly at startup.
// Test the required() helper pattern indirectly.

describe('config', () => {
  it('has expected shape', async () => {
    if (!process.env.SDK_KEY || !process.env.WALLET_PRIVATE_KEY || !process.env.OPENAI_API_KEY) {
      console.log('SKIP: config tests require SDK_KEY, WALLET_PRIVATE_KEY, and OPENAI_API_KEY env vars');
      return;
    }

    const { config } = await import('./config.js');
    assert.equal(typeof config.croo.apiUrl, 'string');
    assert.equal(typeof config.croo.sdkKey, 'string');
    assert.equal(typeof config.croo.walletPrivateKey, 'string');
    assert.equal(typeof config.openai.apiKey, 'string');
    assert.equal(typeof config.agent.name, 'string');
  });
});
