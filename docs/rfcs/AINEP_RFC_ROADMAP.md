# AINEP RFC Submission Roadmap

## Overview

Now that **AINP** (draft-ainp-protocol-00) has been submitted to IETF, here's the recommended roadmap for submitting AINEP RFCs. AINEP extends AINP with email-specific capabilities, so submissions should reference AINP once it's published (or reference the draft name until then).

## Strategic Approach

### Phase 1: Core AINEP Specification (Priority 1)
**Timeline**: Submit after AINP draft-00 is posted (can start immediately)

**Document**: `draft-ainep-email-protocol-00`
- **Source**: `docs/rfcs/001-AINEP-SPEC.md`
- **Title**: "AI-Native Email Protocol (AINEP): An Email Extension for AINP"
- **Status**: Standards Track or Informational
- **Dependencies**: References `draft-ainp-protocol-00` (or RFC once published)

**Key Sections**:
1. Abstract (references AINP)
2. Introduction (explains relationship to AINP)
3. Relationship to AINP (MUST reference AINP)
4. Email-Specific Payload Types
   - ComposeEmail
   - QueryInbox
   - ReplyToEmail
   - ForwardEmail
   - DeleteEmail
5. Alias Resolution (demail.ai)
6. Inbox Management
7. JSON-LD Context (`https://demail.ai/contexts/email/v1`)
8. Security Considerations
9. IANA Considerations
10. References (includes AINP)

**Why First**: This is the core specification that all other AINEP features build upon.

---

### Phase 2: AINEP Extensions (Priority 2)
**Timeline**: Submit 1-2 months after core AINEP draft

**Document**: `draft-ainep-extensions-00`
- **Source**: `docs/rfcs/002-AINEP-Extensions.md`
- **Title**: "AINEP Extensions: Circles, Delegation, and Service Economy Features"
- **Status**: Standards Track or Informational
- **Dependencies**: References `draft-ainep-email-protocol-00` and `draft-ainp-protocol-00`

**Key Sections**:
1. Abstract
2. Introduction
3. Relationship to AINEP Base Specification
4. Circle Invitations and Management
5. Thread Delegation
6. Meeting Requests (Temporal-aware)
7. Referral Incentive Splits
8. Invoicing Payloads
9. Security Considerations
10. References

**Why Second**: These are optional extensions that build on the core AINEP spec.

---

### Phase 3: AINEP Implementation Guide (Priority 3)
**Timeline**: Submit after both core AINEP and extensions are posted

**Document**: `draft-ainep-implementation-guide-00`
- **Title**: "AINEP Implementation Guide and Best Practices"
- **Status**: Informational
- **Dependencies**: References both AINEP drafts and AINP

**Key Sections**:
1. Introduction
2. Implementation Checklist
3. DID Generation and Management
4. Alias Resolution Implementation Examples
5. Inbox Implementation Patterns
6. Error Handling
7. Performance Considerations
8. Security Best Practices
9. Interoperability Testing
10. References

**Why Third**: Helps implementers build compliant AINEP systems.

---

### Phase 4: AINEP JSON-LD Context Specification (Priority 4)
**Timeline**: Can be submitted concurrently with Phase 1 or 2

**Document**: `draft-ainep-jsonld-context-00`
- **Title**: "AINEP JSON-LD Context Specification"
- **Status**: Informational
- **Dependencies**: References AINEP core spec

**Key Sections**:
1. Introduction
2. JSON-LD Context URI: `https://demail.ai/contexts/email/v1`
3. Vocabulary Terms
4. Payload Type Definitions
5. Example Context Document
6. Versioning Strategy
7. References

**Why Fourth**: Provides formal specification of the JSON-LD context used by AINEP.

---

## Submission Strategy

### IETF Stream Options

1. **Independent Submission Stream** (Recommended initially)
   - ✅ Fastest path
   - ✅ No working group required
   - ✅ Good for new protocols
   - ⚠️ Less community review

2. **IETF Working Group** (If applicable)
   - DISPATCH (new protocol work)
   - DID Working Group (if DID-focused)
   - Applications and Real-Time (ART) Area
   - ⚠️ Requires WG formation or adoption

### Submission Timeline

```
Month 0: AINP draft-00 submitted ✅ (DONE)
Month 1-2: Prepare AINEP core draft
Month 2-3: Submit AINEP core draft-00
Month 4-5: Prepare AINEP extensions draft
Month 5-6: Submit AINEP extensions draft-00
Month 6-8: Prepare implementation guide
Month 8-9: Submit implementation guide draft-00
```

### Revision Strategy

- **draft-00**: Initial submission
- **draft-01**: Address IETF feedback
- **draft-02**: Incorporate community comments
- Continue revisions until consensus or publication

---

## Document Preparation Checklist

For each RFC draft:

- [ ] Convert Markdown to IETF XML format (kramdown-rfc)
- [ ] Add proper IETF boilerplate
- [ ] Include RFC 2119 keywords (MUST, SHOULD, MAY, etc.)
- [ ] Add Security Considerations section
- [ ] Add IANA Considerations section (if needed)
- [ ] Format references correctly (RFC 7991)
- [ ] Remove all non-ASCII characters
- [ ] Run `xml2rfc --preptool` validation
- [ ] Run `idnits` check
- [ ] Fix all critical errors
- [ ] Get author information correct
- [ ] Submit to IETF Datatracker

---

## Key Dependencies

### AINEP Core Draft Must Reference:
- ✅ `draft-ainp-protocol-00` (or RFC number once published)
- ✅ RFC 8785 (JSON Canonicalization Scheme)
- ✅ RFC 8949 (CBOR)
- ✅ W3C.DID (Decentralized Identifiers)
- ✅ RFC 2119 (Keywords)

### AINEP Extensions Draft Must Reference:
- ✅ `draft-ainep-email-protocol-00` (or RFC number)
- ✅ `draft-ainp-protocol-00` (or RFC number)
- ✅ All references from core draft

---

## Success Metrics

- **Phase 1 Success**: AINEP core draft posted and receiving feedback
- **Phase 2 Success**: Extensions draft posted
- **Phase 3 Success**: Implementation guide helps implementers
- **Ultimate Goal**: AINEP becomes an IETF standard (RFC)

---

## Next Immediate Steps

1. **Wait for AINP draft-00 to be posted** (1-3 days)
2. **Prepare AINEP core draft**:
   - Convert `docs/rfcs/001-AINEP-SPEC.md` to IETF XML
   - Add proper references to `draft-ainp-protocol-00`
   - Follow same process as AINP submission
3. **Submit AINEP core draft-00** to IETF Datatracker
4. **Monitor feedback** and prepare draft-01 revisions

---

## Notes

- **Can submit AINEP before AINP is published**: Just reference `draft-ainp-protocol-00` in the references section
- **Update references later**: Once AINP becomes an RFC, update AINEP drafts to reference the RFC number
- **Parallel work**: Can prepare multiple drafts simultaneously, but submit sequentially
- **Community engagement**: Consider presenting at IETF meetings or relevant working groups

---

## Questions to Consider

1. **Should AINEP be Standards Track or Informational?**
   - Standards Track: If you want it to become a standard
   - Informational: If documenting existing practice

2. **Working Group or Independent Submission?**
   - Independent: Faster, less review
   - WG: More community input, slower

3. **Single draft or multiple drafts?**
   - Single: Everything in one document (simpler)
   - Multiple: Core + Extensions (more modular, recommended)

---

**Recommended Approach**: Start with **Phase 1 (Core AINEP)** as soon as AINP draft-00 is posted. This establishes the foundation and allows the community to review the core protocol before extensions.

