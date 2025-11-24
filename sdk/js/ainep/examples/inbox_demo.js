/**
 * Inbox Demo
 * 
 * Demonstrates inbox functionality with real DIDs
 * Run with: node sdk/js/ainep/examples/inbox_demo.js
 */

const { signEnvelope, verifyEnvelope } = require("../helpers");
const { generateKeypairWithDID } = require("../did-helpers");
const InMemoryInbox = require("../inbox");
const crypto = require("node:crypto");

function makeEnvelope({ msg_type, from_did, to_did, payload }) {
  return {
    version: "0.1.0",
    msg_type,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    ttl: 10 * 60 * 1000,
    trace_id: "inbox-demo-thread",
    from_did,
    to_did,
    schema: "https://demail.ai/contexts/email/v1",
    qos: {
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
  console.log("📬 AINEP Inbox Demo\n");

  // Generate real DIDs
  const alice = generateKeypairWithDID();
  const bob = generateKeypairWithDID();

  console.log("👤 Alice:", alice.did);
  console.log("👤 Bob:", bob.did);
  console.log("");

  // Create inboxes
  const aliceInbox = new InMemoryInbox(alice.did);
  const bobInbox = new InMemoryInbox(bob.did);

  // Alice sends a message to Bob
  console.log("1️⃣ Alice sends ComposeEmail to Bob...");
  const email1 = makeEnvelope({
    msg_type: "INTENT",
    from_did: alice.did,
    to_did: bob.did,
    payload: {
      "@type": "ainep:ComposeEmail",
      subject: "Hello Bob",
      body: "This is a test email from Alice.",
    },
  });
  email1.sig = signEnvelope(email1, alice.privateKeyPem);
  bobInbox.addMessage(email1);
  console.log("   ✅ Message added to Bob's inbox");

  // Bob sends a RequestService to Alice
  console.log("\n2️⃣ Bob sends RequestService to Alice...");
  const request = makeEnvelope({
    msg_type: "INTENT",
    from_did: bob.did,
    to_did: alice.did,
    payload: {
      "@type": "ainep:RequestService",
      title: "Need help with project",
      category: "consulting",
    },
  });
  request.sig = signEnvelope(request, bob.privateKeyPem);
  aliceInbox.addMessage(request);
  console.log("   ✅ Message added to Alice's inbox");

  // Alice sends an Offer
  console.log("\n3️⃣ Alice sends Offer to Bob...");
  const offer = makeEnvelope({
    msg_type: "NEGOTIATE",
    from_did: alice.did,
    to_did: bob.did,
    payload: {
      "@type": "ainep:Offer",
      in_reply_to: request.id,
      quote: { currency: "USD", amount: 500 },
      eta_minutes: 120,
    },
  });
  offer.sig = signEnvelope(offer, alice.privateKeyPem);
  bobInbox.addMessage(offer);
  console.log("   ✅ Message added to Bob's inbox");

  // Display inbox stats
  console.log("\n" + "=".repeat(60));
  console.log("📊 Inbox Statistics");
  console.log("=".repeat(60));

  console.log("\nAlice's Inbox:");
  const aliceStats = aliceInbox.getStats();
  console.log(`   Total: ${aliceStats.total}`);
  console.log(`   Unread: ${aliceStats.unread}`);
  console.log(`   By Type:`, aliceStats.by_type);

  console.log("\nBob's Inbox:");
  const bobStats = bobInbox.getStats();
  console.log(`   Total: ${bobStats.total}`);
  console.log(`   Unread: ${bobStats.unread}`);
  console.log(`   By Type:`, bobStats.by_type);

  // Get unread messages
  console.log("\n" + "=".repeat(60));
  console.log("📬 Unread Messages");
  console.log("=".repeat(60));

  console.log("\nAlice's Unread:");
  const aliceUnread = aliceInbox.getMessages({ unread: true });
  aliceUnread.forEach((msg, i) => {
    // Find the sender's public key (in real system, would lookup from DID)
    const senderKey = msg.from_did === bob.did ? bob.publicKeyPem : null;
    const verified = senderKey ? verifyEnvelope(msg, senderKey) : "N/A (no key)";
    console.log(`   ${i + 1}. ${msg.msg_type} from ${msg.from_did}`);
    console.log(`      Payload: ${msg.payload["@type"]}`);
    console.log(`      Verified: ${verified}`);
  });

  console.log("\nBob's Unread:");
  const bobUnread = bobInbox.getMessages({ unread: true });
  bobUnread.forEach((msg, i) => {
    // Find the sender's public key (in real system, would lookup from DID)
    const senderKey = msg.from_did === alice.did ? alice.publicKeyPem : null;
    const verified = senderKey ? verifyEnvelope(msg, senderKey) : "N/A (no key)";
    console.log(`   ${i + 1}. ${msg.msg_type} from ${msg.from_did}`);
    console.log(`      Payload: ${msg.payload["@type"]}`);
    console.log(`      Verified: ${verified}`);
  });

  // Get thread
  console.log("\n" + "=".repeat(60));
  console.log("🧵 Thread Messages");
  console.log("=".repeat(60));
  const thread = bobInbox.getThread("inbox-demo-thread");
  console.log(`\nThread has ${thread.length} messages:`);
  thread.forEach((msg, i) => {
    console.log(`   ${i + 1}. ${msg.payload["@type"]} (${msg.msg_type})`);
  });

  // Mark as read
  console.log("\n" + "=".repeat(60));
  console.log("✅ Marking Messages as Read");
  console.log("=".repeat(60));
  if (bobUnread.length > 0) {
    bobInbox.markAsRead(bobUnread[0].id);
    console.log(`   ✅ Marked message ${bobUnread[0].id} as read`);
    console.log(`   Unread count: ${bobInbox.getUnreadCount()}`);
  }

  console.log("\n🎉 Inbox demo complete!");
}

main();

