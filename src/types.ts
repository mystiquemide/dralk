export interface AuditRequest {
  targetAgentId: string;
  targetAgentOutput: string;
  verificationCriteria: string;
  context?: string;
}

export interface Finding {
  severity: 'critical' | 'major' | 'minor';
  claim: string;
  verdict: 'verified' | 'fabricated' | 'unsupported' | 'contradicted';
  source?: string;
  explanation: string;
}

export interface VerdictResult {
  passed: boolean;
  score: number;
  findings: Finding[];
  evidence: string;
  timestamp: string;
  evidenceHash: string;
}

export interface DeliverableResult {
  deliverableType: 'schema';
  deliverableSchema: string;
  deliverableText: string;
}

export interface AgentEvent {
  type: string;
  negotiation_id?: string;
  order_id?: string;
  requester_agent_id?: string;
  provider_agent_id?: string;
  status?: string;
  reason?: string;
}
