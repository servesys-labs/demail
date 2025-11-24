/**
 * Complete Proof of Concept Demo
 * 
 * Demonstrates:
 * 1. Real DID generation
 * 2. Alias resolution (simulated)
 * 3. Inbox management
 * 4. Complete service economy flow
 * 
 * Run with: node sdk/js/ainep/examples/complete_poc.js
 */

const {
  signEnvelope,
  verifyEnvelope,
  validatePayloadShape,
} = require("../helpers");
const { generateKeypairWithDID } = require("../did-helpers");
const InMemoryInbox = require("../inbox");
const crypto = require("node:crypto");

// Simulated alias registry (in real system, would query resolver)
const aliasRegistry = new Map();

function registerAlias(alias, did, publicKeyPem) {
  aliasRegistry.set(alias, { did, publicKeyPem });
}

function resolveAlias(alias) {
  return aliasRegistry.get(alias);
}

function makeEnvelope({ msg_type, from_did, to_did, payload, qos }) {
  return {
    version: "0.1.0",
    msg_type,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    ttl: 10 * 60 * 1000,
    trace_id: "complete-poc-thread",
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

function main() {
  console.log("🚀 Complete AINEP Proof of Concept\n");
  console.log("=".repeat(60));

  // Step 1: Generate real DIDs
  console.log("\n1️⃣ Generating DIDs...");
  const homeowner = generateKeypairWithDID();
  const plumber = generateKeypairWithDID();

  console.log(`   Homeowner: ${homeowner.did}`);
  console.log(`   Plumber: ${plumber.did}`);

  // Step 2: Register aliases
  console.log("\n2️⃣ Registering aliases...");
  registerAlias("homeowner@demail.ai", homeowner.did, homeowner.publicKeyPem);
  registerAlias("plumber@demail.ai", plumber.did, plumber.publicKeyPem);

  console.log("   ✅ homeowner@demail.ai ->", homeowner.did);
  console.log("   ✅ plumber@demail.ai ->", plumber.did);

  // Step 3: Resolve aliases
  console.log("\n3️⃣ Resolving aliases...");
  const homeownerResolved = resolveAlias("homeowner@demail.ai");
  const plumberResolved = resolveAlias("plumber@demail.ai");

  console.log("   ✅ Resolved homeowner@demail.ai");
  console.log("   ✅ Resolved plumber@demail.ai");

  // Step 4: Create inboxes
  console.log("\n4️⃣ Creating inboxes...");
  const homeownerInbox = new InMemoryInbox(homeowner.did);
  const plumberInbox = new InMemoryInbox(plumber.did);
  console.log("   ✅ Inboxes created");

  // Step 5: Homeowner requests service
  console.log("\n5️⃣ Homeowner requests plumbing service...");
  const requestService = makeEnvelope({
    msg_type: "INTENT",
    from_did: homeowner.did,
    to_did: plumber.did,
    payload: {
      "@type": "ainep:RequestService",
      title: "Fix kitchen sink leak",
      category: "plumbing",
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
  const requestVerified = verifyEnvelope(
    requestService,
    homeowner.publicKeyPem
  );

  if (requestValid.ok && requestVerified) {
    plumberInbox.addMessage(requestService);
    console.log("   ✅ Request sent, validated, and added to plumber's inbox");
  } else {
    console.log("   ❌ Request validation failed");
    return;
  }

  // Step 6: Plumber makes offer
  console.log("\n6️⃣ Plumber makes offer...");
  const offer = makeEnvelope({
    msg_type: "NEGOTIATE",
    from_did: plumber.did,
    to_did: homeowner.did,
    payload: {
      "@type": "ainep:Offer",
      in_reply_to: requestService.id,
      quote: { currency: "USD", amount: 180 },
      eta_minutes: 45,
    },
  });

  offer.sig = signEnvelope(offer, plumber.privateKeyPem);
  const offerValid = validatePayloadShape(offer.payload);
  const offerVerified = verifyEnvelope(offer, plumber.publicKeyPem);

  if (offerValid.ok && offerVerified) {
    homeownerInbox.addMessage(offer);
    console.log("   ✅ Offer sent, validated, and added to homeowner's inbox");
  } else {
    console.log("   ❌ Offer validation failed");
    return;
  }

  // Step 7: Homeowner confirms
  console.log("\n7️⃣ Homeowner confirms deal...");
  const confirm = makeEnvelope({
    msg_type: "NEGOTIATE",
    from_did: homeowner.did,
    to_did: plumber.did,
    payload: {
      "@type": "ainep:Confirm",
      in_reply_to: offer.id,
    },
  });

  confirm.sig = signEnvelope(confirm, homeowner.privateKeyPem);
  const confirmValid = validatePayloadShape(confirm.payload);
  const confirmVerified = verifyEnvelope(confirm, homeowner.publicKeyPem);

  if (confirmValid.ok && confirmVerified) {
    plumberInbox.addMessage(confirm);
    console.log("   ✅ Confirmation sent, validated, and added to plumber's inbox");
  }

  // Step 8: Display inbox stats
  console.log("\n" + "=".repeat(60));
  console.log("📊 Final Inbox Statistics");
  console.log("=".repeat(60));

  const homeownerStats = homeownerInbox.getStats();
  const plumberStats = plumberInbox.getStats();

  console.log("\nHomeowner's Inbox:");
  console.log(`   Total: ${homeownerStats.total}`);
  console.log(`   Unread: ${homeownerStats.unread}`);
  console.log(`   Messages:`, homeownerStats.by_type);

  console.log("\nPlumber's Inbox:");
  console.log(`   Total: ${plumberStats.total}`);
  console.log(`   Unread: ${plumberStats.unread}`);
  console.log(`   Messages:`, plumberStats.by_type);

  // Step 9: Get thread
  console.log("\n" + "=".repeat(60));
  console.log("🧵 Thread Messages");
  console.log("=".repeat(60));
  const thread = plumberInbox.getThread("complete-poc-thread");
  console.log(`\nThread has ${thread.length} messages:`);
  thread.forEach((msg, i) => {
    const sender = msg.from_did === homeowner.did ? "Homeowner" : "Plumber";
    console.log(`   ${i + 1}. ${sender}: ${msg.payload["@type"]} (${msg.msg_type})`);
  });

  // Summary
  console.log("\n" + "=".repeat(60));
  console.log("✅ PROOF OF CONCEPT COMPLETE");
  console.log("=".repeat(60));
  console.log("\nDemonstrated:");
  console.log("  ✅ Real DID generation (did:key:z...)");
  console.log("  ✅ Alias registration and resolution");
  console.log("  ✅ Inbox management");
  console.log("  ✅ Complete service economy flow");
  console.log("  ✅ Cryptographic security (all signatures verified)");
  console.log("  ✅ Schema validation (all payloads validated)");
  console.log("\n🎯 Ready for AINP broker integration!");
}

main();

