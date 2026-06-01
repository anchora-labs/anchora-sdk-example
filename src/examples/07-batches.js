/**
 * 07 — Batches: list + details
 *
 * Batches are how Anchora gets the 99.9% cost reduction. Up to 256
 * records share a single on-chain Merkle root + transaction. Each
 * record has a position in that tree and a Merkle proof.
 *
 *   - getBatches({...})          → list batches with pagination + filter
 *   - getBatchDetails(batchId)   → batch metadata + sample records in it
 *   - getBatch(batchId)          → raw batch (on-chain merkleRoot, tx, etc.)
 *
 * Run: node src/examples/07-batches.js
 */

import { client, pp } from '../client.js';

console.log('━━━ 07. Batches — listing + details ━━━\n');

// 1. List recent batches
console.log('— getBatches (last 5 ANCHORED, newest first) —');
const list = await client.getBatches({
  status: 'ANCHORED',
  limit: 5,
  sortBy: 'createdAt',
  sortOrder: 'desc',
});

pp({
  total:    list.pagination?.total,
  returned: (list.data || []).length,
  summary:  list.summary,
});

const batches = list.data || [];

console.log('\nRecent batches:');
batches.slice(0, 5).forEach((b, i) => {
  console.log(`  ${i + 1}. batchId=${b.batchId}  records=${b.projectRecordCount}  block=${b.blockNumber}  tx=${(b.transactionHash || '').slice(0, 12)}…`);
});

// 2. Drill into the most recent one
if (batches.length > 0) {
  const first = batches[0];
  console.log(`\n— getBatchDetails(${first.batchId}) — drill into the newest batch`);
  try {
    const details = await client.getBatchDetails(first.batchId);
    pp({
      batchId:           details.batchId,
      merkleRoot:        details.merkleRoot,
      blockNumber:       details.blockNumber,
      transactionHash:   details.transactionHash,
      anchoredAt:        details.anchoredAt,
      recordCount:       details.recordCount,
      sampleRecordCount: (details.sampleRecords || details.records || []).length,
    });
  } catch (e) {
    console.log('  (getBatchDetails:', e.message + ')');
  }
}

console.log('\n━━━ done ━━━');
