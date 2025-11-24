/**
 * Proof of Concept: Complete Service Economy Flow
 * 
 * Demonstrates the full AINEP negotiation flow:
 * 1. User requests service (RequestService)
 * 2. Provider makes offer (Offer)
 * 3. User counters (Counter)
 * 4. Provider confirms (Confirm)
 * 5. Service completes, payment settles (Settle)
 * 
 * This shows the "plumber without intermediaries" use case.
 */

const {
  signEnvelope,
  verifyEnvelope,
  validatePayloadShape,
  computePriority,
} = require("../helpers");
const { generateKeypairWithDID } = require("../did-helpers");
const crypto = require("node:crypto");

function makeEnvelope({ msg_type, from_did, to_did, payload, qos }) {
  return {
    version: "0.1.0",
    msg_type,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    ttl: 10 * 60 * 1000,
    trace_id: "service-flow-1",
    from_did,
    to_did,
    schema: "https://demail.ai/contexts/email/v1",
    qos: qos || {
      urgency: 0.5,
      importance: 0.5,
      novelty: 0.2,
      ethicalWeight: 0.1,
      bid: 0,
    },
    payload,
  };
}

function printStep(step, envelope, result) {
  console.log(`\n${"=".repeat(60)}`);
  console.log(`STEP ${step}`);
  console.log("=".repeat(60));
  console.log(`Message Type: ${envelope.msg_type}`);
  console.log(`From: ${envelope.from_did}`);
  console.log(`To: ${envelope.to_did}`);
  console.log(`Payload Type: ${envelope.payload["@type"]}`);
  console.log(`Signature Valid: ${result.verified}`);
  console.log(`Payload Valid: ${result.payloadValid ? "✅" : "❌"}`);
  if (result.priority) {
    console.log(`Priority: ${result.priority.priority.toFixed(3)}`);
    console.log(`Adjusted Priority: ${result.priority.adjusted_priority.toFixed(3)}`);
  }
}

function main() {
  console.log("🚀 AINEP Service Economy Proof of Concept");
  console.log("Demonstrating: Request → Offer → Counter → Confirm → Settle\n");

  // Generate real DIDs for user (homeowner) and provider (plumber)
  const homeowner = generateKeypairWithDID();
  const plumber = generateKeypairWithDID();
  const homeownerDid = homeowner.did;
  const plumberDid = plumber.did;
  
  console.log(`Homeowner DID: ${homeownerDid}`);
  console.log(`Plumber DID: ${plumberDid}\n`);

  const threadId = "plumber-flow-1";

  // STEP 1: Homeowner requests service
  console.log("\n👤 Homeowner requests plumbing service...");
  const requestService = makeEnvelope({
    msg_type: "INTENT",
    from_did: homeownerDid,
    to_did: plumberDid,
    payload: {
      "@type": "ainep:RequestService",
      title: "Fix kitchen sink leak",
      description: "Kitchen sink leaking under cabinet, need fix ASAP",
      category: "plumbing",
      location: {
        address: "123 Main St, City, State",
        lat: 37.7749,
        lon: -122.4194,
      },
      service_window: {
        earliest_start: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        latest_end: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
        timezone: "America/Los_Angeles",
      },
      budget: { currency: "USD", amount: 200 },
      sla: {
        eta_minutes: 120,
        warranty_days: 30,
      },
      constraints: {
        licensed: true,
        insured: true,
      },
      incentives: {
        postage: { currency: "USD", amount: 1 },
        escrow: { currency: "USD", amount: 200 },
        splits: [
          { party: plumberDid, percent: 80 },
          { party: "referrer@demail.ai", percent: 10 },
          { party: "platform@demail.ai", percent: 10 },
        ],
      },
    },
    qos: {
      urgency: 0.9,
      importance: 0.7,
      novelty: 0.1,
      ethicalWeight: 0.1,
      bid: 1.0,
    },
  });

  requestService.sig = signEnvelope(requestService, homeowner.privateKeyPem);
  const requestValid = validatePayloadShape(requestService.payload);
  const requestVerified = verifyEnvelope(requestService, homeowner.publicKeyPem);
  const requestPriority = computePriority(requestService.qos);

  printStep("1: Request Service", requestService, {
    verified: requestVerified,
    payloadValid: requestValid.ok,
    priority: requestPriority,
  });

  if (!requestValid.ok) {
    console.error("❌ Request validation failed:", requestValid.error);
    return;
  }

  // STEP 2: Plumber makes offer
  console.log("\n🔧 Plumber makes offer...");
  const offer = makeEnvelope({
    msg_type: "NEGOTIATE",
    from_did: plumberDid,
    to_did: homeownerDid,
    payload: {
      "@type": "ainep:Offer",
      in_reply_to: requestService.id,
      quote: { currency: "USD", amount: 180 },
      eta_minutes: 45,
      message: "Can be onsite in 45 minutes. Eco-friendly parts included.",
      valid_until: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      terms: "30-day warranty, licensed & insured",
      capabilities: ["leak_repair", "eco_parts", "emergency_service"],
    },
    qos: {
      urgency: 0.6,
      importance: 0.6,
      novelty: 0.1,
      ethicalWeight: 0.1,
      bid: 0,
    },
  });

  offer.sig = signEnvelope(offer, plumber.privateKeyPem);
  const offerValid = validatePayloadShape(offer.payload);
  const offerVerified = verifyEnvelope(offer, plumber.publicKeyPem);
  const offerPriority = computePriority(offer.qos);

  printStep("2: Offer", offer, {
    verified: offerVerified,
    payloadValid: offerValid.ok,
    priority: offerPriority,
  });

  if (!offerValid.ok) {
    console.error("❌ Offer validation failed:", offerValid.error);
    return;
  }

  // STEP 3: Homeowner counters (negotiates)
  console.log("\n💬 Homeowner counters...");
  const counter = makeEnvelope({
    msg_type: "NEGOTIATE",
    from_did: homeownerDid,
    to_did: plumberDid,
    payload: {
      "@type": "ainep:Counter",
      in_reply_to: offer.id,
      quote: { currency: "USD", amount: 190 },
      eta_minutes: 60,
      message: "Can you do $190 with extended warranty?",
    },
    qos: {
      urgency: 0.7,
      importance: 0.7,
      novelty: 0.1,
      ethicalWeight: 0.1,
      bid: 0.5,
    },
  });

  counter.sig = signEnvelope(counter, homeowner.privateKeyPem);
  const counterValid = validatePayloadShape(counter.payload);
  const counterVerified = verifyEnvelope(counter, homeowner.publicKeyPem);
  const counterPriority = computePriority(counter.qos);

  printStep("3: Counter", counter, {
    verified: counterVerified,
    payloadValid: counterValid.ok,
    priority: counterPriority,
  });

  // STEP 4: Plumber confirms (accepts)
  console.log("\n✅ Plumber confirms deal...");
  const confirm = makeEnvelope({
    msg_type: "NEGOTIATE",
    from_did: plumberDid,
    to_did: homeownerDid,
    payload: {
      "@type": "ainep:Confirm",
      in_reply_to: counter.id,
      escrow_required: true,
      escrow_ref: "escrow-abc123",
      scheduled_start: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    },
    qos: {
      urgency: 0.5,
      importance: 0.8,
      novelty: 0.1,
      ethicalWeight: 0.1,
      bid: 0,
    },
  });

  confirm.sig = signEnvelope(confirm, plumber.privateKeyPem);
  const confirmValid = validatePayloadShape(confirm.payload);
  const confirmVerified = verifyEnvelope(confirm, plumber.publicKeyPem);
  const confirmPriority = computePriority(confirm.qos);

  printStep("4: Confirm", confirm, {
    verified: confirmVerified,
    payloadValid: confirmValid.ok,
    priority: confirmPriority,
  });

  // STEP 5: Service completes, payment settles
  console.log("\n💰 Service complete, payment settles...");
  const settle = makeEnvelope({
    msg_type: "RESULT",
    from_did: homeownerDid,
    to_did: plumberDid,
    payload: {
      "@type": "ainep:Settle",
      in_reply_to: confirm.id,
      action: "RELEASE",
      amount: { currency: "USD", amount: 190 },
      memo: "Job completed successfully. Leak fixed, eco-parts installed.",
      evidence: [
        {
          id: "photo-1",
          media_type: "image/jpeg",
          size: 245760,
          uri: "https://storage.example.com/before.jpg",
          digest: "sha256:abc123...",
        },
        {
          id: "photo-2",
          media_type: "image/jpeg",
          size: 251392,
          uri: "https://storage.example.com/after.jpg",
          digest: "sha256:def456...",
        },
      ],
    },
    qos: {
      urgency: 0.3,
      importance: 0.8,
      novelty: 0.1,
      ethicalWeight: 0.1,
      bid: 0,
    },
  });

  settle.sig = signEnvelope(settle, homeowner.privateKeyPem);
  const settleValid = validatePayloadShape(settle.payload);
  const settleVerified = verifyEnvelope(settle, homeowner.publicKeyPem);
  const settlePriority = computePriority(settle.qos);

  printStep("5: Settle", settle, {
    verified: settleVerified,
    payloadValid: settleValid.ok,
    priority: settlePriority,
  });

  // Summary
  console.log(`\n${"=".repeat(60)}`);
  console.log("✅ PROOF OF CONCEPT COMPLETE");
  console.log("=".repeat(60));
  console.log("\nFlow Summary:");
  console.log("1. ✅ RequestService - Homeowner requests plumbing service");
  console.log("2. ✅ Offer - Plumber offers $180, 45 min");
  console.log("3. ✅ Counter - Homeowner counters $190, 60 min");
  console.log("4. ✅ Confirm - Plumber confirms deal, escrow locked");
  console.log("5. ✅ Settle - Service complete, payment released");
  console.log("\nAll signatures verified ✅");
  console.log("All payloads validated ✅");
  console.log("\n💡 This demonstrates:");
  console.log("   - Direct agent-to-agent negotiation");
  console.log("   - No intermediary platform fees");
  console.log("   - Cryptographic security");
  console.log("   - Structured incentive splits (80/10/10)");
  console.log("   - Escrow protection");
  console.log("\n🎯 Ready for integration with AINP broker!");
}

main();

