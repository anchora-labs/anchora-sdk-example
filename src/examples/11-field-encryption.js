/**
 * 11 — Field-classified encryption (mutable + immutable + hashable)
 *
 * The advanced encryption mode. You classify each field as:
 *   - mutableFields    → encrypted, can be UPDATED later (e.g., balance, status)
 *   - immutableFields  → encrypted, never changes (e.g., userId, ssn, dob)
 *   - hashFields       → server stores a HASH (lets you SEARCH on the value
 *                        without exposing it; great for emails, phone numbers)
 *
 * Use case: you want to anchor a customer record where some fields are
 * stable (immutable) and others change over time (mutable), while keeping
 * everything encrypted. Server can verify integrity but never sees plaintext.
 *
 * Methods exercised:
 *   - anchorEncrypted(data, key, options)   — field-classified encryption
 *   - anchorSecure(data, key, options)      — same + compliance metadata
 *   - decryptRecord(recordId, key)          — read back the plaintext
 *   - updateMutableFields(id, updates, key) — update only the mutable fields
 *
 * Run: node src/examples/11-field-encryption.js
 */

import { client, pp } from '../client.js';

console.log('━━━ 11. Field-classified encryption ━━━\n');

// MUST be 32+ chars, varied (not all same char)
const encryptionKey = 'field-enc-demo-key-7c8a3b29d51e4f8a91c0d7b3e62a';

// Mock a customer record with a mix of field types.
// IMPORTANT: every field listed in hashFields[] (below) must be UNIQUE
// across runs — the server enforces uniqueness on hashed fields (that's
// the point: privacy-preserving lookup means no two records share the
// same phone hash). We derive phone + ssn from Date.now() so the demo
// re-runs cleanly without manual database cleanup.
const stamp = Date.now();
const customer = {
  // Stable identity fields — set once, never change
  userId:    'CUST-' + stamp,
  email:     'alice+' + stamp + '@example.com',
  ssn:       '123-45-' + (stamp % 10000).toString().padStart(4, '0'),

  // Changes over time
  balance:   1000.50,
  status:    'active',
  lastLogin: new Date().toISOString(),

  // Searchable but private — server enforces uniqueness of the hash
  phone:     '+91-' + (9000000000 + (stamp % 1000000000)).toString(),
};

console.log('Customer record (will be encrypted):');
pp(customer);

// ─── 11a. anchorEncrypted with field classification ───────────────
console.log('\n— anchorEncrypted with field classification —');
const encResult = await client.anchorEncrypted(customer, encryptionKey, {
  mutableFields:   ['balance', 'status', 'lastLogin'],
  immutableFields: ['userId', 'ssn', 'email'],
  hashFields:      ['phone'],   // server stores hash(phone) so you can search later
  metadata:        { source: 'sdk-demo-11', mode: 'field-encrypted' },
});

pp({
  recordId: encResult.recordId,
  hash:     encResult.hash,
  status:   encResult.status,
});

// ─── 11b. decryptRecord — read back the plaintext ─────────────────
console.log('\n— decryptRecord (need the same encryption key) —');
const decrypted = await client.decryptRecord(encResult.recordId, encryptionKey);
console.log('Server returned:');
pp({
  success: decrypted.success,
  data:    decrypted.data || decrypted.decrypted,
});
console.log('Note: the "data" field is split into mutable + immutable sub-objects');
console.log('to make it clear which fields you can update later.');

// ─── 11c. updateMutableFields — update only the mutable ones ─────
console.log('\n— updateMutableFields (only mutable fields can change) —');
try {
  const updated = await client.updateMutableFields(
    encResult.recordId,
    { balance: 1500.75, status: 'premium' },  // both are in mutableFields[]
    encryptionKey,
  );
  pp({
    success:       updated.success,
    updatedFields: updated.updatedFields,
    newVersion:    updated.version,
  });
} catch (e) {
  console.log('  (updateMutableFields:', e.message + ')');
}

// ─── 11d. Try to update an IMMUTABLE field — should fail ─────────
console.log('\n— Try to update an immutable field (should be rejected) —');
try {
  await client.updateMutableFields(
    encResult.recordId,
    { ssn: 'TAMPERED-999-99-9999' },   // ssn is in immutableFields[]
    encryptionKey,
  );
  console.log('  ⚠️  Update went through — server may not enforce strictly');
} catch (e) {
  console.log('  ✅ Server correctly rejected:', e.message);
}

// ─── 11e. anchorSecure — same shape + compliance metadata ────────
console.log('\n— anchorSecure (mandatory encryption + compliance tier) —');
const secureResult = await client.anchorSecure(
  {
    patientId: 'PT-' + Date.now(),
    diagnosis: 'Confidential medical record',
    doctor:    'Dr. Smith',
  },
  encryptionKey,
  {
    immutableFields:  ['patientId'],
    mutableFields:    ['diagnosis'],
    complianceLevel:  'HIPAA',          // tag the record for compliance reporting
    metadata:         { source: 'sdk-demo-11', tier: 'secure' },
  },
);

pp({
  recordId:        secureResult.recordId,
  hash:            secureResult.hash,
  status:          secureResult.status,
  complianceLevel: secureResult.complianceLevel,
});

console.log('\n━━━ done ━━━');
