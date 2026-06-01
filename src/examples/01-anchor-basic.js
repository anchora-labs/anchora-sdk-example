/**
 * 01 — Basic anchor + verify (full lifecycle)
 *
 * The simplest end-to-end flow:
 *   1. Anchor some data → server hashes it + queues for blockchain
 *   2. Wait for worker to batch + anchor on Polygon
 *   3. Retrieve the on-chain proof
 *   4. Verify the data still matches (tamper detection)
 *
 * Run: node src/examples/01-anchor-basic.js
 */

import { client, waitForAnchored, pp } from '../client.js';

console.log('━━━ 01. Basic anchor + verify ━━━\n');

// 1. Anchor data
const data = {
  event: 'order_placed',
  orderId: 'ORD-' + Date.now(),
  userId: 'user_alice',
  amount: 1499.00,
  currency: 'INR',
  placedAt: new Date().toISOString(),
};

console.log('Anchoring data:', data);
const anchor = await client.anchor(data, {
  metadata: { source: 'sdk-demo-01' },
});
console.log('\n✅ Anchor queued:');
pp({ hash: anchor.hash, recordId: anchor.recordId, status: anchor.status });

// 2. Wait for the worker to pick it up and anchor on-chain (~30-60s)
console.log('\n⏳ Waiting for on-chain anchor (typically 30-60s)...');
const proof = await waitForAnchored(anchor.hash);
console.log('\n✅ Anchored on-chain:');
pp({
  blockNumber:     proof.proof.blockNumber,
  transactionHash: proof.proof.transactionHash,
  batchId:         proof.proof.batchId,
  merkleRoot:      proof.proof.merkleRoot,
});

// 3. Verify integrity — pass the ORIGINAL data + hash
const verified = await client.verify(data, { hash: anchor.hash });
console.log('\n✅ Verification result:');
pp({
  verified:           verified.verified,
  status:             verified.status,
  blockchainVerified: verified.blockchainVerified,
});

// 4. Negative test: tamper with the data and verify should FAIL
const tampered = { ...data, amount: 9999.99 };
const tamperResult = await client.verify(tampered, { hash: anchor.hash });
console.log('\n✅ Tamper detection (changed amount 1499 → 9999):');
pp({
  verified: tamperResult.verified,
  status:   tamperResult.status,
  message:  tamperResult.message,
});

console.log('\n━━━ done ━━━');
