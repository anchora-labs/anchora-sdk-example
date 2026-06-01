/**
 * 06 — Records CRUD (get / search / update / delete)
 *
 * Once you've anchored data, you can:
 *   - getRecord(recordId)    → fetch metadata + on-chain proof
 *   - searchRecords({...})   → find records by field hash, project, time range, etc.
 *   - updateMutableFields()  → mutate the "mutable" fields (separated mode only)
 *   - deleteRecord()         → soft-delete (default) or hard-delete
 *
 * Run: node src/examples/06-records-crud.js
 */

import { client, pp } from '../client.js';

console.log('━━━ 06. Records CRUD ━━━\n');

// First anchor something so we have a record to work with
const seed = {
  type: 'crud-demo',
  customerId: 'CUST-' + Date.now(),
  status: 'pending',
  notes: 'Initial record',
};
const anchored = await client.anchor(seed, { metadata: { source: 'sdk-demo-06' } });
console.log('Seed record created:', anchored.recordId);

// 1. getRecord — fetch the record + on-chain proof
console.log('\n— getRecord —');
try {
  const { success, record } = await client.getRecord(anchored.recordId);
  pp({
    success,
    _id:       record?._id,
    hash:      record?.hash,
    status:    record?.status,
    createdAt: record?.createdAt,
  });
} catch (e) {
  console.log('  (getRecord:', e.message + ')');
}

// 2. searchRecords — positional args: (field, value, options)
// The server hashes `value` server-side and looks it up via the
// privacy-preserving fieldHashes index. You never send the raw value plain.
console.log('\n— searchRecords (field=customerId) —');
try {
  const results = await client.searchRecords('customerId', seed.customerId, { limit: 5 });
  const records = results.records || results.data || [];
  console.log(`  found ${records.length} record(s) matching customerId=${seed.customerId}`);
  records.slice(0, 3).forEach((r, i) => {
    console.log(`    ${i + 1}. ${r.hash?.slice(0, 16)}…  status=${r.status}`);
  });
} catch (e) {
  console.log('  (searchRecords:', e.message + ')');
}

// 3. updateMutableFields — only works on records anchored with field-classified
// encryption (mutable vs immutable). For a plain anchor this will fail — which
// is correct behavior. Skipping the call to keep this demo clean.
console.log('\n— updateMutableFields —');
console.log('  Skipped: requires a record anchored with anchorEncrypted() in SEPARATED mode.');
console.log('  See example 03-anchor-encrypted for that flow.');

// 4. deleteRecord — soft-delete (record stays for audit, but hidden from list)
console.log('\n— deleteRecord (soft delete) —');
try {
  const del = await client.deleteRecord(anchored.recordId, { mode: 'soft' });
  pp({ success: del.success, deletedAt: del.deletedAt });
} catch (e) {
  console.log('  (deleteRecord:', e.message + ')');
}

console.log('\n━━━ done ━━━');
