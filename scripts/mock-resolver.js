/**
 * Mock Alias Resolver
 * 
 * Simple HTTP server that resolves human-readable aliases to DIDs
 * Example: GET /resolve/eprasad7@demail.ai -> { did: "did:key:z...", ... }
 * 
 * Run with: node scripts/mock-resolver.js
 */

const express = require("express");
const { generateKeypairWithDID } = require("../sdk/js/ainep/did-helpers");

const app = express();
app.use(express.json());

// In-memory alias registry
const aliases = new Map();

// Initialize with some demo aliases
function initializeDemoAliases() {
  const alice = generateKeypairWithDID();
  const bob = generateKeypairWithDID();
  const plumber = generateKeypairWithDID();

  aliases.set("alice@demail.ai", {
    did: alice.did,
    publicKeyPem: alice.publicKeyPem,
    capabilities: ["compose_email", "request_service", "negotiate"],
    trust: { score: 0.95, verified: true },
    metadata: {
      name: "Alice",
      role: "user",
    },
  });

  aliases.set("bob@demail.ai", {
    did: bob.did,
    publicKeyPem: bob.publicKeyPem,
    capabilities: ["compose_email", "offer_service", "negotiate"],
    trust: { score: 0.90, verified: true },
    metadata: {
      name: "Bob",
      role: "user",
    },
  });

  aliases.set("plumber@demail.ai", {
    did: plumber.did,
    publicKeyPem: plumber.publicKeyPem,
    capabilities: [
      "offer_service",
      "plumbing",
      "emergency_service",
      "licensed",
    ],
    trust: { score: 0.88, verified: true },
    metadata: {
      name: "Bob's Plumbing",
      role: "service_provider",
      category: "plumbing",
    },
  });

  console.log("📋 Demo aliases initialized:");
  aliases.forEach((value, key) => {
    console.log(`   ${key} -> ${value.did}`);
  });
}

// GET /resolve/:alias
app.get("/resolve/:alias", (req, res) => {
  const alias = req.params.alias;

  if (!alias.includes("@")) {
    return res.status(400).json({
      error: "Invalid alias format",
      message: "Alias must be in format: user@demail.ai",
    });
  }

  const resolved = aliases.get(alias);

  if (resolved) {
    res.json({
      alias,
      ...resolved,
      resolution_uri: `https://demail.ai/resolve/${alias}`,
    });
  } else {
    res.status(404).json({
      error: "Alias not found",
      alias,
      message: `No DID registered for ${alias}`,
    });
  }
});

// POST /register - Register a new alias
app.post("/register", (req, res) => {
  const { alias, did, publicKeyPem, capabilities, metadata } = req.body;

  if (!alias || !did) {
    return res.status(400).json({
      error: "Missing required fields",
      required: ["alias", "did"],
    });
  }

  if (!alias.includes("@")) {
    return res.status(400).json({
      error: "Invalid alias format",
      message: "Alias must be in format: user@demail.ai",
    });
  }

  if (aliases.has(alias)) {
    return res.status(409).json({
      error: "Alias already registered",
      alias,
    });
  }

  aliases.set(alias, {
    did,
    publicKeyPem: publicKeyPem || null,
    capabilities: capabilities || [],
    trust: { score: 0.5, verified: false },
    metadata: metadata || {},
  });

  res.status(201).json({
    success: true,
    alias,
    did,
    message: `Alias ${alias} registered successfully`,
  });
});

// GET /aliases - List all registered aliases
app.get("/aliases", (req, res) => {
  const list = Array.from(aliases.entries()).map(([alias, data]) => ({
    alias,
    did: data.did,
    capabilities: data.capabilities,
    trust: data.trust,
  }));

  res.json({
    count: list.length,
    aliases: list,
  });
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "Mock Alias Resolver",
    aliases_registered: aliases.size,
  });
});

const PORT = process.env.PORT || 3000;

// Initialize demo aliases
initializeDemoAliases();

app.listen(PORT, () => {
  console.log("\n🚀 Mock Alias Resolver running");
  console.log(`📍 Listening on http://localhost:${PORT}`);
  console.log(`\n📡 Endpoints:`);
  console.log(`   GET  /resolve/:alias     - Resolve alias to DID`);
  console.log(`   POST /register           - Register new alias`);
  console.log(`   GET  /aliases            - List all aliases`);
  console.log(`   GET  /health             - Health check`);
  console.log(`\n💡 Example:`);
  console.log(`   curl http://localhost:${PORT}/resolve/alice@demail.ai`);
  console.log(`\n`);
});

