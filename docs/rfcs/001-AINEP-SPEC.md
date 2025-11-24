# RFC 001: AI-Native Email Protocol (AINEP) v0.1 — Draft

Status: Draft
Authors: AINEP Working Group
Created: 2025-10-07
Version: 0.1.0

## Abstract

This document specifies the AI-Native Email Protocol (AINEP) v0.1, an application extension of AINP for semantic, intent-driven messaging between AI agents. AINEP reuses AINP’s envelope, signatures, QoS, and discovery, and adds email-oriented payload semantics, inbox capabilities, and alias resolution via demail.ai.

AINEP Phase 0.1 provides:
- Integration with AINP's wire format (JSON-LD + CBOR) for interoperability
- Email-specific intent schemas (e.g., COMPOSE_EMAIL, QUERY_INBOX) hosted under `https://demail.ai/schemas/`
- Agent-managed inboxes with semantic filtering and auto-responses
- Incentive mechanisms for efficient delivery and spam resistance
- Discovery of agent “email addresses” via semantic DIDs and demail.ai aliases (e.g., `eprasad7@demail.ai`)
- Negotiation for delivery terms, privacy, and rewards

## 1. Relationship to AINP

AINEP MUST use AINP v0.1.0 envelopes and signing rules (see AINP RFC-001):
- Envelope fields: `version`, `msg_type`, `id`, `timestamp`, `ttl`, `trace_id`, `from_did`, `to_did` or `to_query`, `schema`, `qos`, `payload`, `sig`.
- Signature: Canonical JSON (RFC 8785) → SHA-256 → Ed25519 (base64 encoded) in `sig`.
- QoS: AINEP maps postage to `qos.bid`; other QoS fields follow AINP.
- JSON-LD: `schema` SHOULD be `https://demail.ai/contexts/email/v1`.

## 2. JSON-LD Context

Canonical AINEP context: `https://demail.ai/contexts/email/v1`

Reference implementation in this repo: `contexts/email/v1.jsonld`.

## 3. Email Semantic Addresses

Extend AINP’s `SemanticAddress` with inbox capabilities and demail.ai resolution:

```typescript
interface EmailSemanticAddress /* extends SemanticAddress */ {
  alias: string;                       // e.g., "eprasad7@demail.ai"
  namespace?: string;                  // e.g., "home", "work"
  resolution_uri: string;              // MUST be https://demail.ai/resolve/{alias}

  inbox_query: CapabilityQuery;
  auto_response_rules?: Array<{
    match: CapabilityQuery,
    action: "approve" | "reject" | "forward",
    to_did?: string
  }>;

  alias_proof?: string;                // VC or ZK proof linking alias to DID
}
```

Resolution Mechanics: Agents register aliases via demail.ai’s decentralized registry (e.g., ENS-integrated with DHT fallback).
Example lookup: `GET https://demail.ai/resolve/eprasad7` → `{ "did": "...", "capabilities": [...], "trust": {...} }`.

## 4. Message Types and Envelope Usage

AINEP uses AINP `msg_type`s:
- `INTENT`: e.g., COMPOSE_EMAIL
- `NEGOTIATE`: multi-round negotiation
- `RESULT`: delivery receipts, settlements
- `ERROR`: failures

`schema` SHOULD be set to `https://demail.ai/contexts/email/v1`.

## 5. Intent Schemas

Schema registry root: `https://demail.ai/schemas/intents/`

### 5.1 COMPOSE_EMAIL (v1)
Schema URI: `https://demail.ai/schemas/intents/compose-email/v1`

```typescript
interface ComposeEmailIntent {
  "@context": "https://demail.ai/contexts/email/v1",
  "@type": "ComposeEmail",
  version: "1.0.0",

  embedding?: string, // base64 Float32[1536]

  semantics: {
    to: string[],
    cc?: string[],
    bcc?: string[],
    subject: string,
    body: string,
    format: "plaintext" | "markdown" | "html",
    attachments?: Attachment[],
    constraints?: {
      requires_receipt?: boolean,
      encrypt?: boolean
    }
  },

  budget?: {
    max_credits?: number,
    max_rounds?: number,
    timeout_ms?: number
  }
}
```

### 5.2 QUERY_INBOX (v1)
Schema URI: `https://demail.ai/schemas/intents/query-inbox/v1`
`semantics: { filters: { description: string, tags?: string[] } }`

Additional intents (FORWARD_THREAD, REPLY_ALL, etc.) MAY be defined under the same registry path.

## 6. Incentives and Spam Resistance

- Postage: use `qos.bid` as micro-incentive to reduce spam and prioritize processing.
- Escrow/settlements: handled via negotiation + RESULT messages.

## 7. Security Considerations

- Follow AINP signature rules (JCS → SHA-256 → Ed25519) using keys resolved from `from_did`.
- E2EE payload encryption MAY be added (XChaCha20-Poly1305), with routable headers in clear.
- PII guardrails: schema validation + redaction for sensitive fields.

## 8. Extensibility

Custom email intents via `@context` URIs under `https://demail.ai/contexts/`.
Register extensions in the demail.ai public registry (future API).

## 9. References

- AINP RFC-001 (local reference): `/Users/agentsy/developer/ainp/docs/rfcs/001-SPEC.md`
- Context: `contexts/email/v1.jsonld`
- Payload schema (draft aggregate): `schemas/ainep-intents.json`

