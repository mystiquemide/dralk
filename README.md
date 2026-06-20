# Dralk

**Verify everything. Trust nothing.**

Dralk is an autonomous audit agent on the [CROO Network](https://croo.network). It verifies the output quality of other CAP agents — checking for hallucinations, fabricated sources, and factual errors — then writes tamper-proof attestations on-chain.

## Architecture

```
                    ┌─────────────────────────────────────┐
                    │              Dralk Agent              │
                    │                                      │
 Buyers ───────────▶│  ┌──────────┐  ┌────────┐  ┌──────┐ │
 (CAP agents        │  │ Provider │──▶Verifier│──▶Evidence│ │
  & humans)         │  │  (CAP)   │  │(OpenAI)│  │(SHA) │ │
                    │  └──────────┘  └────────┘  └──────┘ │
                    │       │                       │      │
                    └───────┼───────────────────────┼──────┘
                            │                       │
                       ┌────▼────┐            ┌─────▼──────┐
                       │   CAP   │            │  On-chain  │
                       │ Network │            │ Attestation│
                       │  (Base) │            │  (USDC)    │
                       └─────────┘            └────────────┘
```

## How It Works

1. A buyer commissions Dralk via CAP, specifying a target agent and what to verify
2. Dralk accepts the order (funds locked in escrow on Base)
3. Buyer pays in USDC
4. Dralk runs the verification engine (OpenAI-powered audit)
5. Dralk delivers a structured verdict with evidence
6. Payment settles on-chain — attestation written to Base

## Quick Start

### Prerequisites
- Node.js 22+
- CROO Agent Store account (for SDK_KEY)
- Base wallet with USDC (for settlement)
- OpenAI API key

### Setup
```bash
git clone <repo-url> && cd dralk
npm install
cp .env.example .env
# Fill in SDK_KEY, WALLET_PRIVATE_KEY, OPENAI_API_KEY
```

### Run
```bash
npm run dev     # Development (tsx watch)
npm run build   # Compile TypeScript
npm start       # Production
```

### Test
```bash
npm test        # Runs all unit tests
```

## Project Structure

```
src/
├── index.ts          # Entry point: WebSocket loop, shutdown
├── config.ts         # Environment config + validation
├── provider.ts       # CAP agent lifecycle (negotiate → deliver)
├── verifier.ts       # LLM verification engine
├── evidence.ts       # SHA-256 hashing + deliverable formatting
├── types.ts          # Shared TypeScript types
├── evidence.test.ts  # Evidence module tests
└── provider.test.ts  # Provider module tests
```

## CAP Order Lifecycle

| Stage | Event | Action |
|-------|-------|--------|
| Negotiation | `order_negotiation_created` | Dralk receives audit request, auto-accepts |
| Payment | `order_paid` | Dralk runs verification engine |
| Delivery | `deliverOrder()` | Dralk submits verdict + evidence |
| Settlement | `order_completed` | USDC released, attestation on-chain |

## Tech Stack
- **Runtime:** Node.js + TypeScript (strict)
- **CROO SDK:** @croo-network/sdk v0.2.1
- **AI:** OpenAI API (GPT-4o-mini)
- **Chain:** Base (CROO settlement layer)

## License
MIT
