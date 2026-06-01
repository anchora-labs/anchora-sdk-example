/**
 * 03 — Encrypted anchor (AES-256-GCM)
 *
 * For when you DO want to store data on Anchora but encrypted so even
 * Anchora staff (or anyone who gets DB access) can't read it. You bring
 * your own encryption key; the server only ever sees ciphertext.
 *
 * Algorithm: AES-256-GCM with PBKDF2 key derivation (100k iterations,
 * SHA-256). Same params on both sides — guaranteed round-trip.
 *
 * Run: node src/examples/03-anchor-encrypted.js
 */

import { client, pp } from '../client.js';

console.log('━━━ 03. Encrypted anchor + decrypt ━━━\n');

// Your encryption key — keep this safe! Without it the data is unrecoverable.
// In production, generate a strong key per user/tenant and store it securely
// (e.g., AWS KMS, HashiCorp Vault, customer's own keychain).
const encryptionKey = 'my-super-strong-key-must-be-at-least-32-chars-long';

// Include a timestamp so re-running the demo produces a unique hash.
// Anchoring the EXACT same content twice gives the same SHA-256, and the
// server rejects duplicates (the on-chain proof is already there).
const data = {
  cardLast4:     '4242',
  customerEmail: 'alice@example.com',
  amount:        99.99,
  ipAddress:     '192.168.1.42',
  recordedAt:    new Date().toISOString(),
};

console.log('Plain data (will be encrypted before sending):');
pp(data);

const result = await client.anchorPlain(data, {
  encryptionKey,
  metadata: { source: 'sdk-demo-03', mode: 'encrypted' },
});

console.log('\n✅ Encrypted + anchored:');
pp({
  hash: result.hash,
  recordId: result.recordId,
  status: result.status,
  encrypted: result.encrypted,
});

// Later, to read the data back you MUST supply the same encryption key.
// The server can't decrypt without it — that's the whole point.
console.log('\n📋 To recover this data, you need:');
console.log('   1. recordId:', result.recordId);
console.log('   2. The same encryptionKey you used above');
console.log('   3. Call: client.decryptRecord(recordId, encryptionKey)');

console.log('\n━━━ done ━━━');
