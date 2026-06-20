import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hashEvidence, formatDeliverable } from './evidence.js';
import type { VerdictResult } from './types.js';

describe('evidence', () => {
  const baseVerdict = {
    passed: false,
    score: 40,
    findings: [
      {
        severity: 'critical' as const,
        claim: 'The sky is green',
        verdict: 'contradicted' as const,
        source: 'https://example.com',
        explanation: 'The sky is blue, not green',
      },
      {
        severity: 'major' as const,
        claim: 'Water boils at 50C',
        verdict: 'fabricated' as const,
        explanation: 'Water boils at 100C at sea level',
      },
    ],
    evidence: 'Two claims checked. One contradicted, one fabricated.',
    timestamp: '2026-07-01T00:00:00.000Z',
  };

  describe('hashEvidence', () => {
    it('produces a 64-char hex string', () => {
      const hash = hashEvidence(baseVerdict);
      assert.equal(hash.length, 64);
      assert.match(hash, /^[a-f0-9]{64}$/);
    });

    it('is deterministic for same input', () => {
      const a = hashEvidence(baseVerdict);
      const b = hashEvidence(baseVerdict);
      assert.equal(a, b);
    });

    it('changes when findings change', () => {
      const modified = {
        ...baseVerdict,
        findings: [...baseVerdict.findings],
      };
      const a = hashEvidence(baseVerdict);
      modified.findings[0] = { ...modified.findings[0], claim: 'different claim' };
      const b = hashEvidence(modified);
      assert.notEqual(a, b);
    });

    it('is independent of evidenceHash field', () => {
      const a = hashEvidence(baseVerdict);
      const withHash: VerdictResult = { ...baseVerdict, evidenceHash: 'abc123' };
      const b = hashEvidence(withHash);
      assert.equal(a, b);
    });
  });

  describe('formatDeliverable', () => {
    it('returns schema deliverable type', () => {
      const result = formatDeliverable({
        ...baseVerdict,
        evidenceHash: hashEvidence(baseVerdict),
      });
      assert.equal(result.deliverableType, 'schema');
    });

    it('includes score and verdict in text', () => {
      const result = formatDeliverable({
        ...baseVerdict,
        evidenceHash: hashEvidence(baseVerdict),
      });
      assert.match(result.deliverableText, /40\/100/);
      assert.match(result.deliverableText, /FAILED/);
    });

    it('shows PASSED when score is high', () => {
      const passed = formatDeliverable({
        passed: true,
        score: 95,
        findings: [],
        evidence: 'All clear',
        timestamp: '2026-07-01T00:00:00.000Z',
        evidenceHash: 'abc',
      });
      assert.match(passed.deliverableText, /PASSED/);
    });

    it('includes finding details in text', () => {
      const result = formatDeliverable({
        ...baseVerdict,
        evidenceHash: hashEvidence(baseVerdict),
      });
      assert.match(result.deliverableText, /CRITICAL/);
      assert.match(result.deliverableText, /CONTRADICTED/);
      assert.match(result.deliverableText, /The sky is green/);
    });

    it('provides JSON schema', () => {
      const result = formatDeliverable({
        ...baseVerdict,
        evidenceHash: hashEvidence(baseVerdict),
      });
      const schema = JSON.parse(result.deliverableSchema);
      assert.equal(schema.type, 'object');
      assert.ok(schema.properties.passed);
      assert.ok(schema.properties.score);
      assert.ok(schema.properties.evidenceHash);
    });
  });
});
