/**
 * Tests for AINEP helpers: canonicalization, signing, verification, validation
 */

const { describe, it } = require("node:test");
const assert = require("node:assert");
const crypto = require("node:crypto");
const {
  canonicalizeEnvelopeForSig,
  signEnvelope,
  verifyEnvelope,
  validatePayloadShape,
  computePriority,
} = require("./helpers");

function genEd25519() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
  return {
    publicKeyPem: publicKey.export({ type: "spki", format: "pem" }).toString(),
    privateKeyPem: privateKey
      .export({ type: "pkcs8", format: "pem" })
      .toString(),
  };
}

describe("AINEP Helpers", () => {
  describe("canonicalizeEnvelopeForSig", () => {
    it("should remove sig field before canonicalization", () => {
      const envelope = {
        version: "0.1.0",
        id: "test-id",
        sig: "test-signature",
        payload: { test: "data" },
      };

      const canonical = canonicalizeEnvelopeForSig(envelope);
      const parsed = JSON.parse(canonical);

      assert.strictEqual(parsed.sig, undefined);
      assert.strictEqual(parsed.version, "0.1.0");
      assert.strictEqual(parsed.id, "test-id");
    });

    it("should produce deterministic output (same input = same output)", () => {
      const envelope = {
        version: "0.1.0",
        id: "test-id",
        timestamp: 1234567890,
        payload: { test: "data" },
      };

      const canonical1 = canonicalizeEnvelopeForSig(envelope);
      const canonical2 = canonicalizeEnvelopeForSig(envelope);

      assert.strictEqual(canonical1, canonical2);
    });

    it("should handle nested objects", () => {
      const envelope = {
        version: "0.1.0",
        id: "test-id",
        payload: {
          "@type": "ainep:ComposeEmail",
          subject: "Test",
          body: "Hello",
          metadata: { nested: { deep: "value" } },
        },
      };

      const canonical = canonicalizeEnvelopeForSig(envelope);
      assert.doesNotThrow(() => JSON.parse(canonical));
    });
  });

  describe("signEnvelope", () => {
    it("should sign envelope and return base64 signature", () => {
      const keys = genEd25519();
      const envelope = {
        version: "0.1.0",
        id: "test-id",
        timestamp: Date.now(),
        payload: { test: "data" },
      };

      const signature = signEnvelope(envelope, keys.privateKeyPem);

      assert.strictEqual(typeof signature, "string");
      assert(signature.length > 0);
      // Base64 signature should be ~88 characters for Ed25519
      assert(signature.length > 80);
    });

    it("should produce same signature for identical envelopes", () => {
      const keys = genEd25519();
      const envelope = {
        version: "0.1.0",
        id: "test-id",
        timestamp: 1234567890,
        payload: { test: "data" },
      };

      const sig1 = signEnvelope(envelope, keys.privateKeyPem);
      const sig2 = signEnvelope(envelope, keys.privateKeyPem);

      assert.strictEqual(sig1, sig2);
    });

    it("should ignore existing sig field when signing", () => {
      const keys = genEd25519();
      const envelope1 = {
        version: "0.1.0",
        id: "test-id",
        timestamp: 1234567890,
        payload: { test: "data" },
      };
      const envelope2 = { ...envelope1, sig: "existing-sig" };

      const sig1 = signEnvelope(envelope1, keys.privateKeyPem);
      const sig2 = signEnvelope(envelope2, keys.privateKeyPem);

      assert.strictEqual(sig1, sig2);
    });
  });

  describe("verifyEnvelope", () => {
    it("should verify valid signature", () => {
      const keys = genEd25519();
      const envelope = {
        version: "0.1.0",
        id: "test-id",
        timestamp: Date.now(),
        payload: { test: "data" },
      };

      envelope.sig = signEnvelope(envelope, keys.privateKeyPem);
      const isValid = verifyEnvelope(envelope, keys.publicKeyPem);

      assert.strictEqual(isValid, true);
    });

    it("should reject invalid signature", () => {
      const keys = genEd25519();
      const envelope = {
        version: "0.1.0",
        id: "test-id",
        timestamp: Date.now(),
        payload: { test: "data" },
        sig: "invalid-signature",
      };

      const isValid = verifyEnvelope(envelope, keys.publicKeyPem);

      assert.strictEqual(isValid, false);
    });

    it("should reject signature with wrong public key", () => {
      const keys1 = genEd25519();
      const keys2 = genEd25519();
      const envelope = {
        version: "0.1.0",
        id: "test-id",
        timestamp: Date.now(),
        payload: { test: "data" },
      };

      envelope.sig = signEnvelope(envelope, keys1.privateKeyPem);
      const isValid = verifyEnvelope(envelope, keys2.publicKeyPem);

      assert.strictEqual(isValid, false);
    });

    it("should return false for envelope without sig field", () => {
      const keys = genEd25519();
      const envelope = {
        version: "0.1.0",
        id: "test-id",
        payload: { test: "data" },
      };

      const isValid = verifyEnvelope(envelope, keys.publicKeyPem);

      assert.strictEqual(isValid, false);
    });

    it("should return false for invalid envelope structure", () => {
      const keys = genEd25519();

      assert.strictEqual(verifyEnvelope(null, keys.publicKeyPem), false);
      assert.strictEqual(verifyEnvelope({}, keys.publicKeyPem), false);
      assert.strictEqual(verifyEnvelope("not-an-object", keys.publicKeyPem), false);
    });
  });

  describe("validatePayloadShape", () => {
    it("should validate ComposeEmail payload", () => {
      const payload = {
        "@type": "ainep:ComposeEmail",
        subject: "Test Subject",
        body: "Test body content",
      };

      const result = validatePayloadShape(payload);

      assert.strictEqual(result.ok, true);
    });

    it("should reject ComposeEmail without required fields", () => {
      const payload = {
        "@type": "ainep:ComposeEmail",
        subject: "Test Subject",
        // missing body
      };

      const result = validatePayloadShape(payload);

      assert.strictEqual(result.ok, false);
      assert(result.error.includes("body"));
    });

    it("should validate RequestService payload", () => {
      const payload = {
        "@type": "ainep:RequestService",
        title: "Fix leak",
        category: "plumbing",
      };

      const result = validatePayloadShape(payload);

      assert.strictEqual(result.ok, true);
    });

    it("should validate Offer payload", () => {
      const payload = {
        "@type": "ainep:Offer",
        quote: { currency: "USD", amount: 100 },
        eta_minutes: 60,
      };

      const result = validatePayloadShape(payload);

      assert.strictEqual(result.ok, true);
    });

    it("should validate CircleInvite payload", () => {
      const payload = {
        "@type": "ainep:CircleInvite",
        circle_id: "circle-123",
        invitee: "bob@demail.ai",
      };

      const result = validatePayloadShape(payload);

      assert.strictEqual(result.ok, true);
    });

    it("should reject payload without @type", () => {
      const payload = {
        subject: "Test",
        body: "Test",
      };

      const result = validatePayloadShape(payload);

      assert.strictEqual(result.ok, false);
      assert(result.error.includes("@type"));
    });

    it("should reject invalid payload type", () => {
      const payload = {
        "@type": "invalid:Type",
        subject: "Test",
      };

      const result = validatePayloadShape(payload);

      assert.strictEqual(result.ok, false);
    });

    it("should reject non-object payload", () => {
      assert.strictEqual(validatePayloadShape(null).ok, false);
      assert.strictEqual(validatePayloadShape("string").ok, false);
      assert.strictEqual(validatePayloadShape(123).ok, false);
      assert.strictEqual(validatePayloadShape([]).ok, false);
    });

    it("should validate payload with optional fields", () => {
      const payload = {
        "@type": "ainep:ComposeEmail",
        subject: "Test",
        body: "Test",
        in_reply_to: "msg-123",
        attachments: [],
      };

      const result = validatePayloadShape(payload);

      assert.strictEqual(result.ok, true);
    });
  });

  describe("computePriority", () => {
    it("should compute priority with default weights", () => {
      const qos = {
        urgency: 0.8,
        importance: 0.6,
        novelty: 0.4,
        ethicalWeight: 0.2,
        bid: 0,
      };

      const result = computePriority(qos);

      assert("priority" in result);
      assert("adjusted_priority" in result);
      assert(result.priority > 0);
      assert(result.adjusted_priority >= result.priority);
    });

    it("should apply bid adjustment", () => {
      const qos1 = {
        urgency: 0.5,
        importance: 0.5,
        novelty: 0.5,
        ethicalWeight: 0.5,
        bid: 0,
      };

      const qos2 = {
        ...qos1,
        bid: 20,
      };

      const result1 = computePriority(qos1);
      const result2 = computePriority(qos2);

      assert(result2.adjusted_priority > result1.adjusted_priority);
    });

    it("should use custom weights when provided", () => {
      const qos = {
        urgency: 0.5,
        importance: 0.5,
        novelty: 0.5,
        ethicalWeight: 0.5,
        bid: 0,
      };

      const customWeights = {
        urgency: 0.5,
        importance: 0.5,
        novelty: 0,
        ethicalWeight: 0,
      };

      const result = computePriority(qos, customWeights);

      assert.strictEqual(result.priority, 0.5); // Only urgency + importance
    });

    it("should handle missing QoS fields", () => {
      const qos = {
        urgency: 0.5,
        // missing other fields
      };

      const result = computePriority(qos);

      assert(result.priority >= 0);
      assert(result.adjusted_priority >= 0);
    });
  });
});

