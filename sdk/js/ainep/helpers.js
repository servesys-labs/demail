// AINEP/AINP helpers: canonicalization, sign, verify, payload validation
// Uses RFC 8785 compliant json-canonicalize (same as AINP SDK)

const crypto = require("node:crypto");
const { canonicalize } = require("json-canonicalize");
const Ajv = require("ajv");
const addFormats = require("ajv-formats");
const path = require("path");
const fs = require("fs");

// Load schema from project root
const schemaPath = path.join(__dirname, "../../../schemas/ainep-intents.json");
const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8"));

// Initialize AJV validator
// Note: Remove $schema field for AJV compatibility (it's metadata, not part of validation)
const schemaForValidation = { ...schema };
delete schemaForValidation.$schema;

const ajv = new Ajv({
  allErrors: true,
  strict: false,
  validateSchema: false, // Skip schema validation since we're removing $schema
});
addFormats(ajv);
const validatePayload = ajv.compile(schemaForValidation);

/**
 * Create canonical JSON representation of AINP envelope for signing
 * Uses RFC 8785 compliant json-canonicalize (same as AINP broker/SDK)
 * Removes 'sig' field before canonicalization per AINP RFC-001 Section 3.6
 * @param {object} envelope - AINP envelope to canonicalize
 * @returns {string} Canonical JSON string (RFC 8785 compliant)
 */
function canonicalizeEnvelopeForSig(envelope) {
  // Remove sig field before canonicalization (per AINP signing rules)
  const { sig, ...envelopeWithoutSig } = envelope;

  // Use json-canonicalize for RFC 8785 compliant canonicalization
  return canonicalize(envelopeWithoutSig);
}

function sha256(data) {
  return crypto.createHash("sha256").update(data).digest();
}

// Sign canonicalized envelope (string) per AINP RFC-001: JCS -> SHA-256 -> Ed25519
function signEnvelope(envelope, privateKeyPem) {
  const canonical = canonicalizeEnvelopeForSig(envelope);
  const digest = sha256(Buffer.from(canonical, "utf8"));
  const key = crypto.createPrivateKey(privateKeyPem);
  const sig = crypto.sign(null, digest, key); // Ed25519 signs the provided bytes
  return sig.toString("base64");
}

function verifyEnvelope(envelope, publicKeyPem) {
  if (
    !envelope ||
    typeof envelope !== "object" ||
    typeof envelope.sig !== "string"
  ) {
    return false;
  }
  const signature = Buffer.from(envelope.sig, "base64");
  const canonical = canonicalizeEnvelopeForSig(envelope);
  const digest = sha256(Buffer.from(canonical, "utf8"));
  const key = crypto.createPublicKey(publicKeyPem);
  return crypto.verify(null, digest, key, signature);
}

/**
 * Validate AINEP payload against JSON Schema
 * Uses schemas/ainep-intents.json for full validation
 * @param {object} payload - AINEP payload to validate
 * @returns {{ok: boolean, error?: string, errors?: Array}} Validation result
 */
function validatePayloadShape(payload) {
  if (!payload || typeof payload !== "object") {
    return { ok: false, error: "payload must be an object" };
  }

  const t = payload["@type"];
  if (typeof t !== "string") {
    return { ok: false, error: "payload.@type is required" };
  }

  // Validate against JSON Schema
  const valid = validatePayload(payload);

  if (!valid) {
    const errors = validatePayload.errors || [];
    const errorMessages = errors
      .map((err) => `${err.instancePath || "root"}: ${err.message}`)
      .join("; ");

    return {
      ok: false,
      error: `Schema validation failed: ${errorMessages}`,
      errors: errors,
    };
  }

  return { ok: true };
}

function computePriority(qos, weights) {
  const w = Object.assign(
    { urgency: 0.3, importance: 0.3, novelty: 0.2, ethicalWeight: 0.2 },
    weights || {}
  );
  const p =
    (qos.urgency || 0) * w.urgency +
    (qos.importance || 0) * w.importance +
    (qos.novelty || 0) * w.novelty +
    (qos.ethicalWeight || 0) * w.ethicalWeight;
  const bid = Math.max(0, qos.bid || 0);
  const adjusted = p + 0.5 * Math.tanh(bid / 10);
  return { priority: p, adjusted_priority: adjusted };
}

module.exports = {
  canonicalizeEnvelopeForSig,
  signEnvelope,
  verifyEnvelope,
  validatePayloadShape,
  computePriority,
};
