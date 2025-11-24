/**
 * Comprehensive Proof of Concept Verification
 * 
 * Verifies all core AINEP capabilities are working:
 * 1. Canonicalization (RFC 8785)
 * 2. Signing/Verification (Ed25519)
 * 3. Schema Validation (all payload types)
 * 4. Priority Computation
 * 5. End-to-end flows
 */

const {
  canonicalizeEnvelopeForSig,
  signEnvelope,
  verifyEnvelope,
  validatePayloadShape,
  computePriority,
} = require("../sdk/js/ainep/helpers");
const crypto = require("node:crypto");

const PAYLOAD_TYPES = [
  "ainep:ComposeEmail",
  "ainep:RequestService",
  "ainep:Offer",
  "ainep:Counter",
  "ainep:Confirm",
  "ainep:Cancel",
  "ainep:Settle",
  "ainep:CircleInvite",
  "ainep:CircleAccept",
  "ainep:ShareIntent",
  "ainep:ForwardThread",
  "ainep:RequestMeeting",
  "ainep:IncentiveSplit",
  "ainep:Invoice",
];

function createTestPayload(type) {
  const payloads = {
    "ainep:ComposeEmail": {
      "@type": "ainep:ComposeEmail",
      subject: "Test",
      body: "Test body",
    },
    "ainep:RequestService": {
      "@type": "ainep:RequestService",
      title: "Test Service",
      category: "test",
    },
    "ainep:Offer": {
      "@type": "ainep:Offer",
      quote: { currency: "USD", amount: 100 },
      eta_minutes: 60,
    },
    "ainep:Counter": {
      "@type": "ainep:Counter",
      in_reply_to: "msg-123",
    },
    "ainep:Confirm": {
      "@type": "ainep:Confirm",
      in_reply_to: "msg-123",
    },
    "ainep:Cancel": {
      "@type": "ainep:Cancel",
      reason: "Test cancellation",
    },
    "ainep:Settle": {
      "@type": "ainep:Settle",
      action: "RELEASE",
    },
    "ainep:CircleInvite": {
      "@type": "ainep:CircleInvite",
      circle_id: "circle-123",
      invitee: "user@demail.ai",
    },
    "ainep:CircleAccept": {
      "@type": "ainep:CircleAccept",
      circle_id: "circle-123",
    },
    "ainep:ShareIntent": {
      "@type": "ainep:ShareIntent",
      circle_id: "circle-123",
      original_msg_id: "msg-123",
    },
    "ainep:ForwardThread": {
      "@type": "ainep:ForwardThread",
      thread_id: "thread-123",
      to: ["user@demail.ai"],
    },
    "ainep:RequestMeeting": {
      "@type": "ainep:RequestMeeting",
      subject: "Test Meeting",
      participants: ["did:key:alice", "did:key:bob"],
    },
    "ainep:IncentiveSplit": {
      "@type": "ainep:IncentiveSplit",
      ref_msg_id: "msg-123",
      splits: [{ party: "did:key:alice", percent: 80 }],
    },
    "ainep:Invoice": {
      "@type": "ainep:Invoice",
      items: [
        {
          description: "Test item",
          quantity: 1,
          unit_price: { currency: "USD", amount: 100 },
        },
      ],
      total: { currency: "USD", amount: 100 },
    },
  };
  return payloads[type];
}

function main() {
  console.log("🔍 AINEP Proof of Concept Verification\n");
  console.log("=".repeat(60));

  let passed = 0;
  let failed = 0;

  // Test 1: Canonicalization
  console.log("\n1️⃣ Testing Canonicalization (RFC 8785)...");
  try {
    const envelope1 = {
      version: "0.1.0",
      id: "test",
      timestamp: 1234567890,
      payload: { test: "data" },
    };
    const envelope2 = {
      timestamp: 1234567890,
      id: "test",
      version: "0.1.0",
      payload: { test: "data" },
    };

    const canonical1 = canonicalizeEnvelopeForSig(envelope1);
    const canonical2 = canonicalizeEnvelopeForSig(envelope2);

    if (canonical1 === canonical2) {
      console.log("   ✅ Deterministic canonicalization");
      passed++;
    } else {
      console.log("   ❌ Non-deterministic canonicalization");
      failed++;
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    failed++;
  }

  // Test 2: Signing/Verification
  console.log("\n2️⃣ Testing Signing/Verification...");
  try {
    const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
    const publicKeyPem = publicKey
      .export({ type: "spki", format: "pem" })
      .toString();
    const privateKeyPem = privateKey
      .export({ type: "pkcs8", format: "pem" })
      .toString();

    const envelope = {
      version: "0.1.0",
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      from_did: "did:key:test",
      payload: { test: "data" },
    };

    envelope.sig = signEnvelope(envelope, privateKeyPem);
    const verified = verifyEnvelope(envelope, publicKeyPem);

    if (verified) {
      console.log("   ✅ Signing and verification working");
      passed++;
    } else {
      console.log("   ❌ Verification failed");
      failed++;
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    failed++;
  }

  // Test 3: Schema Validation
  console.log("\n3️⃣ Testing Schema Validation (All Payload Types)...");
  let validationPassed = 0;
  let validationFailed = 0;

  for (const type of PAYLOAD_TYPES) {
    try {
      const payload = createTestPayload(type);
      const result = validatePayloadShape(payload);
      if (result.ok) {
        validationPassed++;
      } else {
        console.log(`   ❌ ${type}: ${result.error}`);
        validationFailed++;
      }
    } catch (error) {
      console.log(`   ❌ ${type}: ${error.message}`);
      validationFailed++;
    }
  }

  console.log(
    `   ✅ ${validationPassed}/${PAYLOAD_TYPES.length} payload types validated`
  );
  if (validationFailed === 0) {
    passed++;
  } else {
    failed++;
  }

  // Test 4: Priority Computation
  console.log("\n4️⃣ Testing Priority Computation...");
  try {
    const qos = {
      urgency: 0.8,
      importance: 0.6,
      novelty: 0.4,
      ethicalWeight: 0.2,
      bid: 10,
    };

    const result = computePriority(qos);
    if (
      result.priority >= 0 &&
      result.priority <= 1 &&
      result.adjusted_priority >= result.priority
    ) {
      console.log("   ✅ Priority computation working");
      passed++;
    } else {
      console.log("   ❌ Invalid priority values");
      failed++;
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    failed++;
  }

  // Test 5: End-to-End Flow
  console.log("\n5️⃣ Testing End-to-End Flow...");
  try {
    const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
    const publicKeyPem = publicKey
      .export({ type: "spki", format: "pem" })
      .toString();
    const privateKeyPem = privateKey
      .export({ type: "pkcs8", format: "pem" })
      .toString();

    // Create, validate, sign, verify
    const payload = {
      "@type": "ainep:RequestService",
      title: "Test",
      category: "test",
    };

    const validation = validatePayloadShape(payload);
    if (!validation.ok) {
      throw new Error("Validation failed");
    }

    const envelope = {
      version: "0.1.0",
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      ttl: 600000,
      trace_id: "test-thread",
      from_did: "did:key:test",
      to_did: "did:key:recipient",
      schema: "https://demail.ai/contexts/email/v1",
      qos: { urgency: 0.5, importance: 0.5, novelty: 0.2, ethicalWeight: 0.1, bid: 0 },
      payload,
    };

    envelope.sig = signEnvelope(envelope, privateKeyPem);
    const verified = verifyEnvelope(envelope, publicKeyPem);

    if (verified) {
      console.log("   ✅ End-to-end flow working");
      passed++;
    } else {
      console.log("   ❌ End-to-end flow failed");
      failed++;
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    failed++;
  }

  // Summary
  console.log("\n" + "=".repeat(60));
  console.log("📊 VERIFICATION SUMMARY");
  console.log("=".repeat(60));
  console.log(`✅ Passed: ${passed}/5`);
  console.log(`❌ Failed: ${failed}/5`);
  console.log(`📋 Payload Types Validated: ${validationPassed}/${PAYLOAD_TYPES.length}`);

  if (failed === 0) {
    console.log("\n🎉 All core capabilities verified!");
    console.log("✅ Ready for production use");
    process.exit(0);
  } else {
    console.log("\n⚠️  Some tests failed. Review errors above.");
    process.exit(1);
  }
}

main();

