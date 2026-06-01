/**
 * 02 — Hash-only mode (privacy-first)
 *
 * Hash-only is the strongest privacy mode: the server stores ONLY the
 * SHA-256 hash. Your raw data never touches Anchora's database. You can
 * still prove later that the data existed at a specific point in time.
 *
 * Use case: medical records, financial transactions, anything sensitive.
 * The customer keeps the data; Anchora just timestamps the hash.
 *
 * Run: node src/examples/02-anchor-hash-only.js
 */

import { client, pp } from '../client.js';

console.log('━━━ 02. Hash-only anchor (server stores only the hash) ━━━\n');

const sensitiveData = {
  patientId: 'PT-' + Date.now(),
  diagnosis: 'Type 2 Diabetes',
  prescription: 'Metformin 500mg',
  doctor: 'Dr. Sharma',
  visitedAt: new Date().toISOString(),
};

console.log('Patient record (kept LOCAL — never sent to server):');
pp(sensitiveData);

// anchorHash sends ONLY the SHA-256 — the server never sees the data
const result = await client.anchorHash(sensitiveData, {
  metadata: { source: 'sdk-demo-02', mode: 'hash-only' },
});

console.log('\n✅ Hash anchored (server has no idea what the data is):');
pp({
  hash: result.hash,
  recordId: result.recordId,
  status: result.status,
});

// Later, to PROVE this record existed: re-hash the original data + verify
console.log('\n📋 To prove this later, your app just keeps:');
console.log('   1. The original data (in YOUR database)');
console.log('   2. The hash:', result.hash);
console.log('\n   Then anyone with both can verify on-chain via:');
console.log('   client.verify(originalData, { hash: ' + result.hash.slice(0, 16) + '... })');

console.log('\n━━━ done ━━━');
