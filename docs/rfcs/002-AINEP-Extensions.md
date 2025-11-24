# RFC 002: AINEP Extensions — Circles, Delegation, Referrals (Draft)

Status: Draft
Authors: AINEP Working Group
Created: 2025-10-07
Version: 0.1.0-ext

## Scope
This RFC introduces optional AINEP payloads that build on AINP v0.1.0 envelopes and the AINEP base spec:
- Shared workspaces (Circles) for multi-agent collaboration
- Delegation and thread forwarding with policy metadata
- Temporal-aware meeting requests
- Referral incentive splits
- Invoicing for service-economy flows

## New Payload Types (JSON-LD @type)
- `ainep:CircleInvite` — invite an alias/DID to a circle with a role
- `ainep:CircleAccept` — accept membership
- `ainep:ShareIntent` — share an existing message with a circle
- `ainep:ForwardThread` — forward a thread with optional `delegate_to_did` and policy
- `ainep:RequestMeeting` — propose meeting with optional `temporal_embedding`
- `ainep:IncentiveSplit` — attach or update referral splits for a referenced message
- `ainep:Invoice` — structured invoice payload

These payloads are defined in `schemas/ainep-intents.json` and terms in `contexts/email/v1.jsonld`.

## AINP Mapping
- All payloads are carried in AINP `INTENT` or `NEGOTIATE` envelopes.
- Use `schema = https://demail.ai/contexts/email/v1`.
- Sign per AINP (JCS → SHA-256 → Ed25519 → base64 `sig`).

## Example: Circle Invite
```json
{
  "version": "0.1.0",
  "msg_type": "INTENT",
  "id": "c2f7...",
  "timestamp": 1760155600000,
  "ttl": 600000,
  "trace_id": "thread-circle-1",
  "from_did": "did:key:z6MkRequester...",
  "to_did": "did:key:z6MkInvitee...",
  "schema": "https://demail.ai/contexts/email/v1",
  "qos": { "urgency": 0.4, "importance": 0.5, "novelty": 0.3, "ethicalWeight": 0.1, "bid": 0 },
  "payload": { "@type": "ainep:CircleInvite", "circle_id": "circle-abc", "invitee": "helper@demail.ai", "role": "editor", "message": "Join our home services workspace" },
  "sig": "..."
}
```

## Security & Policy Notes
- Circle membership SHOULD be verified via DID-anchored proofs; maintain audit logs.
- Delegation policies SHOULD be explicit (read, comment, edit) and time-bound.
- Referral splits SHOULD cap total percent ≤ 100.

## Backwards Compatibility
These types are additive and do not change AINP envelopes. Non-supporting agents SHOULD ignore unknown `@type` payloads.

