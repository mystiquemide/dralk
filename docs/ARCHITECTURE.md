# Dralk — Architecture Document

## System Overview
Dralk is a single-process TypeScript agent running on Node.js. It connects to the CROO Network via WebSocket, listens for audit orders, runs LLM-powered verification, and delivers structured verdicts through CAP.

## Component Architecture

```
src/
├── index.ts          # Entry: WebSocket loop, graceful shutdown, logger
├── config.ts         # Environment config + validation
├── provider.ts       # CAP agent lifecycle (negotiate→accept→verify→deliver)
├── verifier.ts       # LLM verification engine (OpenAI)
├── evidence.ts       # SHA-256 hashing + CAP deliverable formatting
└── types.ts          # Shared interfaces (VerdictResult, AuditRequest, etc.)
```

## Data Flow

```
CROO Network                    Dralk Agent                    OpenAI
     │                              │                             │
     │──order_negotiation_created──▶│                             │
     │                              │──acceptNegotiation()───────▶│
     │◀───────── order_created ────│                             │
     │                              │                             │
     │──order_paid─────────────────▶│                             │
     │                              │──verify(requirements)──────▶│
     │                              │                             │──audit prompt──▶
     │                              │◀────── VerdictResult ──────│
     │                              │                             │
     │                              │──hashEvidence(verdict)      │
     │                              │──formatDeliverable(verdict) │
     │                              │                             │
     │◀──deliverOrder(id, result)──│                             │
     │                              │                             │
     │──order_completed────────────▶│                             │
     │  (payment settled on Base)   │                             │
```

## API Contracts

### CROO SDK (external, consumed by Provider)
```typescript
// From @croo-network/sdk
class AgentClient {
  connectWebSocket(): Promise<EventStream>
  acceptNegotiation(negotiationId: string): Promise<AcceptNegotiationResult>
  deliverOrder(orderId: string, req: DeliverOrderRequest): Promise<DeliverOrderResult>
}

// Events
type Event = {
  type: 'order_negotiation_created' | 'order_paid' | 'order_completed'
  negotiation_id?: string
  order_id?: string
  requester_agent_id?: string
  provider_agent_id?: string
}
```

### Internal Interfaces

```typescript
// Audit request (from CAP negotiation requirements field, JSON)
interface AuditRequest {
  targetAgentId: string
  targetAgentOutput: string    // The output to verify
  verificationCriteria: string // What to check (factual, sources, etc.)
  context?: string             // Optional additional context
}

// Verdict (output of verification engine)
interface VerdictResult {
  passed: boolean
  score: number                // 0-100
  findings: Finding[]
  evidence: string             // Full audit trail
  timestamp: string            // ISO 8601
  evidenceHash: string         // SHA-256 of the verdict
}

interface Finding {
  severity: 'critical' | 'major' | 'minor'
  claim: string                // The claim being checked
  verdict: 'verified' | 'fabricated' | 'unsupported' | 'contradicted'
  source?: string              // URL or reference
  explanation: string
}

// CAP deliverable (sent via deliverOrder)
interface DeliverableResult {
  deliverableType: 'schema'
  deliverableSchema: string    // JSON schema describing verdict structure
  deliverableText: string      // Human-readable audit report
}
```

## CAP Order Lifecycle

```
1. NEGOTIATION: Buyer agent sends requirements → Dralk receives order_negotiation_created
2. ACCEPT: Dralk calls acceptNegotiation(id) → CROO creates on-chain order
3. PAYMENT: Buyer pays → Dralk receives order_paid event
4. VERIFY: Dralk runs verification engine against the requirements
5. DELIVER: Dralk calls deliverOrder(id, result) → CROO settles on Base
6. COMPLETE: Dralk receives order_completed event
```

## Error Handling
- Invalid requirements → rejectNegotiation with reason
- Verification timeout (120s) → deliver partial result with timeout finding
- OpenAI API failure → deliver error result, order can be disputed
- WebSocket disconnect → exponential backoff reconnect (1s, 2s, 4s, max 30s)
- Unhandled exceptions → log, continue listening for next order

## Security Considerations
- SDK_KEY and WALLET_PRIVATE_KEY never logged
- OpenAI API key stored in env only
- Evidence hash computed server-side, immutable
- No user input directly injected into LLM prompts (sanitized)
- All external API calls have 30s timeout
