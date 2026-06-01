/**
 * 09 — Local utilities (NO API key, NO network)
 *
 * Pure client-side crypto helpers. Use these to:
 *   - Hash data the SAME way Anchora's server does (for offline verification)
 *   - Encrypt / decrypt with AES-256-GCM
 *   - Generate strong random encryption keys
 *   - Validate that a user-supplied key is strong enough
 *
 * NOTHING in this file calls the Anchora API. You could run this on
 * a plane with no internet.
 *
 * Run: node src/examples/09-local-utilities.js
 */

import { HashService, EncryptionService, AnchoraClient } from '@anchora/sdk';

// Some helpers live on AnchoraClient (instance methods), some on the static
// services. validateEncryptionKey is a client method — instantiate a
// throwaway client so we don't need an API key for it.
const validator = new AnchoraClient({ apiKey: 'offline', projectId: 'offline' });

console.log('━━━ 09. Local utilities (offline crypto) ━━━\n');

// 1. Hash any data — same bytes as the server would produce
console.log('— HashService.computeHash —');
const data = { orderId: 'ORD-789', amount: 49.99, currency: 'USD' };
const hash = HashService.computeHash(data);
console.log('  input :', data);
console.log('  hash  :', hash);
console.log('  match :', HashService.verifyHash(data, hash) ? '✅ yes' : '❌ no');

// 2. Determinism + key-order independence
console.log('\n— Canonical JSON: key order does not matter —');
const a = HashService.computeHash({ b: 2, a: 1 });
const b = HashService.computeHash({ a: 1, b: 2 });
console.log('  hash({b:2, a:1}) =', a.slice(0, 24) + '…');
console.log('  hash({a:1, b:2}) =', b.slice(0, 24) + '…');
console.log('  same?', a === b ? '✅ yes' : '❌ no');

// 3. Generate a strong encryption key
console.log('\n— EncryptionService.generateKey —');
const key = EncryptionService.generateKey(64);
console.log('  64-char key:', key.slice(0, 24) + '...' + key.slice(-12));

// 4. Validate a key's strength
console.log('\n— validateEncryptionKey —');
const checks = [
  { key: 'short',                                description: 'too short (< 32 chars)' },
  { key: 'a'.repeat(64),                         description: 'long but all same char (weak)' },
  { key: '7c8a3b29d51e4f8a91c0d7b3e62a8f49d0e1', description: 'good — varied hex string' },
];
// validateEncryptionKey THROWS for weak keys (it's a strict validator, not
// a soft check). Wrap in try/catch to handle both pass + fail outcomes.
for (const c of checks) {
  try {
    validator.validateEncryptionKey(c.key);
    console.log(`  ${c.description.padEnd(40)} ✅ accepted`);
  } catch (e) {
    console.log(`  ${c.description.padEnd(40)} ❌ rejected: ${e.message}`);
  }
}

// 5. Encrypt + decrypt round-trip (no network)
console.log('\n— Encrypt + decrypt round-trip —');
const plain = { card: '4242-4242-4242-4242', cvv: '123' };
const enc = await EncryptionService.encrypt(plain, key);
console.log('  encrypted (first 32 chars):', enc.encrypted.slice(0, 32) + '...');
console.log('  algorithm:                  ', enc.algorithm);
console.log('  iterations:                 ', enc.iterations);

const decrypted = await EncryptionService.decrypt(
  enc.encrypted, key, enc.iv, enc.authTag, enc.salt, enc.iterations
);
console.log('  decrypted matches?         ', JSON.stringify(decrypted) === JSON.stringify(plain) ? '✅ yes' : '❌ no');

console.log('\n━━━ done ━━━');
