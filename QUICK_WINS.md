# Quick Wins to Complete PoC

These are the fastest ways to demonstrate a complete proof of concept.

## 1. Add Proper DID Generation (30 minutes)

Currently using placeholder DIDs. Add real `did:key` generation:

```javascript
// Add to helpers.js or create did-helpers.js
const { generateKeypair, publicKeyToDID } = require('@ainp/sdk'); // If available
// OR implement using multiformats library
```

**Impact**: Demos will use real DIDs instead of placeholders.

## 2. Mock Alias Resolver (1 hour)

Simple Express server that resolves aliases:

```javascript
// scripts/mock-resolver.js
const express = require('express');
const app = express();

const aliases = {
  'eprasad7@demail.ai': {
    did: 'did:key:z6Mk...',
    capabilities: [...],
    trust: { score: 0.9 }
  }
};

app.get('/resolve/:alias', (req, res) => {
  const alias = req.params.alias;
  const resolved = aliases[alias];
  if (resolved) {
    res.json(resolved);
  } else {
    res.status(404).json({ error: 'Alias not found' });
  }
});

app.listen(3000);
```

**Impact**: Can demonstrate human-readable address resolution.

## 3. In-Memory Inbox (2 hours)

Simple message storage for demo:

```javascript
// sdk/js/ainep/inbox.js
class InMemoryInbox {
  constructor(did) {
    this.did = did;
    this.messages = [];
  }

  addMessage(envelope) {
    this.messages.push({
      ...envelope,
      received_at: Date.now(),
      read: false
    });
  }

  getMessages(filters = {}) {
    // Simple filtering
    return this.messages.filter(msg => {
      if (filters.unread && msg.read) return false;
      if (filters.msg_type && msg.msg_type !== filters.msg_type) return false;
      return true;
    });
  }
}
```

**Impact**: Can demonstrate inbox management.

## 4. Integration Test with AINP (2 hours)

If AINP broker is running, create integration test:

```javascript
// tests/integration/ainp-integration.test.js
// Test sending AINEP envelope through AINP broker
```

**Impact**: Demonstrates real-world integration.

## Priority Order

1. **DID Generation** - Makes demos more realistic
2. **Mock Resolver** - Shows alias resolution concept
3. **In-Memory Inbox** - Shows inbox capabilities
4. **AINP Integration** - Shows real-world usage

## Estimated Time to Complete PoC

- DID Generation: 30 min
- Mock Resolver: 1 hour
- In-Memory Inbox: 2 hours
- Integration Test: 2 hours

**Total: ~5.5 hours** to have a complete, demonstrable PoC.

