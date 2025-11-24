/**
 * DID (Decentralized Identifier) Helpers
 * 
 * Generates did:key identifiers from Ed25519 keys
 * Format: did:key:z{base58(multicodec(0xed01) + publicKeyBytes)}
 */

const crypto = require("node:crypto");
const bs58lib = require("bs58");
const bs58 = bs58lib.default || bs58lib;

/**
 * Generate Ed25519 keypair and return DID
 * @returns {{did: string, publicKeyPem: string, privateKeyPem: string}}
 */
function generateKeypairWithDID() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
  
  const publicKeyPem = publicKey.export({ type: "spki", format: "pem" }).toString();
  const privateKeyPem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
  
  // Extract raw public key bytes (32 bytes for Ed25519)
  const publicKeyRaw = publicKey.export({ type: "spki", format: "der" });
  // Ed25519 public key is the last 32 bytes of the SPKI structure
  const publicKeyBytes = publicKeyRaw.slice(-32);
  
  // Create multicodec prefix for Ed25519 (0xed01)
  // Format: varint(0xed01) + publicKeyBytes
  // 0xed01 = 60673 in decimal, which needs varint encoding
  // For Ed25519, the varint is 0xed01 (2 bytes: 0xed, 0x01)
  const multicodecPrefix = Buffer.from([0xed, 0x01]);
  const prefixedKey = Buffer.concat([multicodecPrefix, publicKeyBytes]);
  
  // Base58 encode (using Bitcoin alphabet, which is what did:key uses)
  const didKeySuffix = bs58.encode(prefixedKey);
  const did = `did:key:z${didKeySuffix}`;
  
  return {
    did,
    publicKeyPem,
    privateKeyPem,
  };
}

/**
 * Extract DID from Ed25519 public key PEM
 * @param {string} publicKeyPem - PEM formatted public key
 * @returns {string} DID
 */
function publicKeyToDID(publicKeyPem) {
  const publicKey = crypto.createPublicKey(publicKeyPem);
  const publicKeyRaw = publicKey.export({ type: "spki", format: "der" });
  const publicKeyBytes = publicKeyRaw.slice(-32);
  
  const multicodecPrefix = Buffer.from([0xed, 0x01]);
  const prefixedKey = Buffer.concat([multicodecPrefix, publicKeyBytes]);
  
  const didKeySuffix = bs58.encode(prefixedKey);
  return `did:key:z${didKeySuffix}`;
}

module.exports = {
  generateKeypairWithDID,
  publicKeyToDID,
};

