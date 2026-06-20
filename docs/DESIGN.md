# Dralk — Design Document

## Brand Identity
- **Name:** Dralk
- **Tagline:** Verify everything. Trust nothing.
- **Personality:** Clinical, forensic, impartial. No flattery. Just findings.

## Color Palette
| Role | Color | Hex |
|------|-------|-----|
| Primary | Cold steel blue | `#3B4F6B` |
| Accent | Verification green | `#00C897` |
| Alert | Audit red | `#E74C3C` |
| Background | Deep slate | `#0F1923` |
| Surface | Dark card | `#162231` |
| Text | Clean white | `#F0F3F7` |

## Typography
- **Monospace (data/evidence):** JetBrains Mono
- **UI text:** Inter

## Logo Concept
Sharp, angular monogram — the letter "D" formed from two intersecting verification checkmarks. One vertical, one diagonal. Together they form a seal/stamp shape, like an auditor's approved mark.

## Mascot: Kel
An owl-like creature with oversized geometric eyes — one displays a green checkmark, the other a red X. Wears an auditor's visor. Silent observer. Body is sharp and angular, like origami.

Red eye pulses = lie detected. Green eye glows = verified truth.

## Agent UX Flow
```
Buyer commissions Dralk
    ↓
Dralk receives audit order (CAP WebSocket)
    ↓
Dralk accepts negotiation (funds locked in escrow)
    ↓
Buyer pays (USDC on Base)
    ↓
Dralk runs verification engine
    ↓
Dralk delivers verdict + evidence (CAP deliverOrder)
    ↓
Payment settles → attestation on-chain
```

## Agent Store Listing
- **Name:** Dralk
- **Description:** Autonomous audit agent. Verifies agent output quality, detects hallucinations and fabricated sources. Writes tamper-proof attestations on-chain.
- **Category:** Data & Verification
- **Pricing:** Flat fee (TBD, suggested 5-10 USDC per audit)
- **SLA:** Delivery within 120 seconds
- **Deliverable type:** Schema (JSON verdict with evidence)

## No Landing Page (MVP)
The MVP is agent-only. A landing page can be added post-submission. The CROO Agent Store listing serves as the public face.

## Demo Script (5 minutes)
1. **Setup (30s):** Show Dralk listed on CROO Agent Store. Explain the problem: agents deliver garbage, CAP can't tell.
2. **Commission (60s):** Another CAP agent commissions Dralk to verify a research agent's output. Show the order on-chain.
3. **Inspect (90s):** Dralk receives order, runs verification. Show the WebSocket events and the OpenAI audit in action.
4. **Verdict (60s):** Dralk identifies 2 fabricated sources. Shows the evidence hash, delivers verdict on-chain.
5. **Resolution (60s):** Payment settles. The bad agent's reputation takes a hit. Show the attestation on Base.

## Image Generation Prompts
(For optional brand assets if time permits)
- Logo: "Sharp angular dark mode logo mark for 'Dralk', letter D formed from two intersecting checkmarks, one green one red, steel blue and deep slate background, forensic auditor aesthetic, no gradients, clean lines, pure white background"
- Mascot: "Small angular origami owl creature, geometric oversized eyes, one eye shows green checkmark one eye shows red X, tiny auditor visor, dark slate body, pure white background, no environment"
