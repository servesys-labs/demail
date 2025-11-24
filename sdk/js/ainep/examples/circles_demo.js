// Demo: Shared Agent Workspaces (Circles) using AINP envelopes + AINEP payloads
// Run with: node sdk/js/ainep/examples/circles_demo.js

const {
  signEnvelope,
  verifyEnvelope,
  canonicalizeEnvelopeForSig,
} = require("../helpers");
const crypto = require("node:crypto");

function genEd25519() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
  return {
    publicKeyPem: publicKey.export({ type: "spki", format: "pem" }).toString(),
    privateKeyPem: privateKey
      .export({ type: "pkcs8", format: "pem" })
      .toString(),
  };
}

function makeEnvelope({ msg_type, from_did, to_did, to_query, payload }) {
  return {
    version: "0.1.0",
    msg_type,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    ttl: 10 * 60 * 1000,
    trace_id: "circle-demo-thread-1",
    from_did,
    ...(to_did ? { to_did } : {}),
    ...(to_query ? { to_query } : {}),
    schema: "https://demail.ai/contexts/email/v1",
    qos: {
      urgency: 0.4,
      importance: 0.5,
      novelty: 0.2,
      ethicalWeight: 0.1,
      bid: 0,
    },
    payload,
  };
}

function main() {
  // Simulate two agents
  const alice = genEd25519();
  const bob = genEd25519();
  const aliceDid = "did:key:alice";
  const bobDid = "did:key:bob";
  const circleId = "circle-abc";

  // 1) Alice invites Bob to a circle
  let invite = makeEnvelope({
    msg_type: "INTENT",
    from_did: aliceDid,
    to_did: bobDid,
    payload: {
      "@type": "ainep:CircleInvite",
      circle_id: circleId,
      invitee: "bob@demail.ai",
      role: "editor",
      message: "Join our workspace",
    },
  });
  invite.sig = signEnvelope(invite, alice.privateKeyPem);
  console.log("Invite canonical:", canonicalizeEnvelopeForSig(invite));
  console.log("Invite signed:", verifyEnvelope(invite, alice.publicKeyPem));

  // 2) Bob accepts
  let accept = makeEnvelope({
    msg_type: "INTENT",
    from_did: bobDid,
    to_did: aliceDid,
    payload: { "@type": "ainep:CircleAccept", circle_id: circleId },
  });
  accept.sig = signEnvelope(accept, bob.privateKeyPem);
  console.log("Accept signed:", verifyEnvelope(accept, bob.publicKeyPem));

  // 3) Alice shares an existing intent with the circle
  let share = makeEnvelope({
    msg_type: "INTENT",
    from_did: aliceDid,
    to_did: bobDid,
    payload: {
      "@type": "ainep:ShareIntent",
      circle_id: circleId,
      original_msg_id: invite.id,
      permissions: "comment",
      note: "Thoughts?",
    },
  });
  share.sig = signEnvelope(share, alice.privateKeyPem);
  console.log("Share signed:", verifyEnvelope(share, alice.publicKeyPem));

  // 4) Alice forwards a thread to Bob with delegation
  let fwd = makeEnvelope({
    msg_type: "INTENT",
    from_did: aliceDid,
    to_did: bobDid,
    payload: {
      "@type": "ainep:ForwardThread",
      thread_id: "thread-xyz",
      to: ["bob@demail.ai"],
      delegate_to_did: bobDid,
      policy: "You may reply and negotiate up to $150.",
    },
  });
  fwd.sig = signEnvelope(fwd, alice.privateKeyPem);
  console.log("Forward signed:", verifyEnvelope(fwd, alice.publicKeyPem));
}

main();
