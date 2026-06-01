/**
 * 04 — Batch anchor (multiple records in one API call)
 *
 * Anchor up to 100 records in a single request — much cheaper than
 * 100 separate API calls, and more efficient on the server side.
 * Each record still gets its own hash + position in the Merkle tree.
 *
 * Run: node src/examples/04-anchor-batch.js
 */

import { client, pp } from '../client.js';

console.log('━━━ 04. Batch anchor (5 records, 1 API call) ━━━\n');

// Each entry needs a `data` wrapper (so you can attach per-record options
// like webhookUrl or metadata if you want them separate).
const records = [
  { data: { type: 'invoice', invoiceId: 'INV-001', amount: 1200, customer: 'Acme Corp' } },
  { data: { type: 'invoice', invoiceId: 'INV-002', amount: 850,  customer: 'Globex Inc' } },
  { data: { type: 'invoice', invoiceId: 'INV-003', amount: 3300, customer: 'Initech' } },
  { data: { type: 'invoice', invoiceId: 'INV-004', amount: 1750, customer: 'Soylent Co' } },
  { data: { type: 'invoice', invoiceId: 'INV-005', amount: 600,  customer: 'Hooli' } },
];

console.log(`Anchoring ${records.length} invoices in one call...`);
const result = await client.anchorBatch(records, {
  metadata: { source: 'sdk-demo-04', batch: 'monthly-invoices' },
});

console.log('\n✅ Batch result:');
pp({
  success: result.success,
  totalQueued: result.results?.length || result.count,
  message: result.message,
});

console.log('\nIndividual hashes (each record has its own):');
(result.results || []).forEach((r, i) => {
  console.log(`  ${i + 1}. ${records[i].data.invoiceId} → ${r.hash?.slice(0, 16)}…`);
});

console.log('\n━━━ done ━━━');
