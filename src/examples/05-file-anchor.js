/**
 * 05 — File anchor + verify
 *
 * Hash and anchor a file (PDF, image, DOCX, etc.) without uploading
 * the file contents. The SHA-256 hash is computed locally with streaming
 * (memory-safe even for large files up to 50MB).
 *
 * Use case: document authenticity. University certificates, medical
 * scans, legal contracts — hash now, prove later that the file hasn't
 * been changed.
 *
 * Run: node src/examples/05-file-anchor.js
 */

import { client, pp } from '../client.js';
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const filePath = join(__dirname, '..', '..', 'test-files', 'sample-certificate.txt');

// Create a sample file to anchor
writeFileSync(filePath, [
  '═══════════════════════════════════════════════════',
  '   ANCHORA UNIVERSITY — CERTIFICATE OF COMPLETION  ',
  '═══════════════════════════════════════════════════',
  '',
  'This certifies that VIGNESHWARAN BS has completed',
  'the course "Blockchain Data Anchoring" with merit.',
  '',
  'Issued: ' + new Date().toISOString(),
  'Certificate ID: ' + 'CERT-' + Date.now(),
  '',
  '═══════════════════════════════════════════════════',
].join('\n'));

console.log('━━━ 05. File anchor (local hash, no file upload) ━━━\n');
console.log('File:', filePath);

// 1. Hash the file LOCALLY (no API call) — streaming SHA-256
const hashResult = await client.hashFile(filePath);
const localHash = hashResult.hash;
console.log('\n📦 Local file metadata + SHA-256:');
console.log('   file:  ', hashResult.fileInfo.name, `(${hashResult.fileInfo.size} bytes)`);
console.log('   hash:  ', localHash);

// 2. Anchor the file's hash (sends only the hash + filename, NOT contents)
const result = await client.anchorFile(filePath, {
  metadata: { source: 'sdk-demo-05', docType: 'certificate' },
});

console.log('\n✅ File anchor result:');
pp({
  hash: result.hash || result.fileHash,
  recordId: result.recordId,
  status: result.status,
  // The server tags the record so we can find file uploads later
});

console.log('\n📋 Note: server may hash the upload as multipart/form-data envelope');
console.log('   rather than the raw file bytes. For raw-bytes parity, use hashFile()');
console.log('   on both ends (client + server-side verifier) — they\'ll match.');

console.log('\n━━━ done ━━━');
