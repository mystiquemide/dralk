import { createHash } from 'crypto';
import type { VerdictResult, DeliverableResult } from './types.js';

export function hashEvidence(verdict: Omit<VerdictResult, 'evidenceHash'>): string {
  const payload = JSON.stringify({
    passed: verdict.passed,
    score: verdict.score,
    findings: verdict.findings,
    evidence: verdict.evidence,
    timestamp: verdict.timestamp,
  });
  return createHash('sha256').update(payload).digest('hex');
}

const VERDICT_SCHEMA = JSON.stringify({
  $schema: 'http://json-schema.org/draft-07/schema#',
  type: 'object',
  properties: {
    passed: { type: 'boolean', description: 'Whether the audit passed' },
    score: { type: 'number', minimum: 0, maximum: 100 },
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          severity: { type: 'string', enum: ['critical', 'major', 'minor'] },
          claim: { type: 'string' },
          verdict: { type: 'string', enum: ['verified', 'fabricated', 'unsupported', 'contradicted'] },
          source: { type: 'string' },
          explanation: { type: 'string' },
        },
        required: ['severity', 'claim', 'verdict', 'explanation'],
      },
    },
    evidence: { type: 'string' },
    timestamp: { type: 'string', format: 'date-time' },
    evidenceHash: { type: 'string', description: 'SHA-256 hash of the verdict' },
  },
  required: ['passed', 'score', 'findings', 'evidence', 'timestamp', 'evidenceHash'],
});

export function formatDeliverable(verdict: VerdictResult): DeliverableResult {
  const passedCount = verdict.findings.filter(f => f.verdict === 'verified').length;
  const failedCount = verdict.findings.filter(f => f.verdict !== 'verified').length;

  const report = [
    `DRALK AUDIT REPORT`,
    `Score: ${verdict.score}/100 | Verdict: ${verdict.passed ? 'PASSED' : 'FAILED'}`,
    `Claims checked: ${verdict.findings.length} | Verified: ${passedCount} | Issues: ${failedCount}`,
    `Evidence hash: ${verdict.evidenceHash}`,
    `Timestamp: ${verdict.timestamp}`,
    '',
    ...verdict.findings.map(f =>
      `[${f.severity.toUpperCase()}] ${f.verdict.toUpperCase()}: ${f.claim}\n  ${f.explanation}${f.source ? `\n  Source: ${f.source}` : ''}`
    ),
  ].join('\n');

  return {
    deliverableType: 'schema',
    deliverableSchema: VERDICT_SCHEMA,
    deliverableText: report,
  };
}
