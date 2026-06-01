# Anchora SDK — Demo Library

Working examples for every category of the `@anchora/sdk` JavaScript SDK.

Every file under `src/examples/` is a **complete, runnable script** that exercises one feature of the SDK against the live Anchora API.

## Setup

```bash
npm install                 # already done — installs @anchora/sdk + dotenv
```

Make sure `.env` has these two values:

```
ANCHORA_API_KEY=dcp_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
ANCHORA_PROJECT_ID=proj_xxxxxxxxxxxxxxxxxxxxxxxx
# optional:
# ANCHORA_BASE_URL=https://api.anchora.co.in    (default)
```

## Examples

| # | File | What it shows |
|---|---|---|
| 1 | `src/examples/01-anchor-basic.js` | Full lifecycle: anchor → wait for on-chain → read proof → verify → tamper detection |
| 2 | `src/examples/02-anchor-hash-only.js` | **Privacy-first** — server stores only the hash; data stays local |
| 3 | `src/examples/03-anchor-encrypted.js` | AES-256-GCM encryption — server only sees ciphertext |
| 4 | `src/examples/04-anchor-batch.js` | Anchor 5 records in 1 API call (cheaper, faster) |
| 5 | `src/examples/05-file-anchor.js` | Hash + anchor a file (PDF, image, etc.) without uploading contents |
| 6 | `src/examples/06-records-crud.js` | `getRecord`, `searchRecords`, `updateMutableFields`, `deleteRecord` |
| 7 | `src/examples/07-batches.js` | List batches, drill into batch details |
| 8 | `src/examples/08-webhooks-analytics.js` | Webhooks log, analytics summary, rate limit, health |
| 9 | `src/examples/09-local-utilities.js` | **Offline** crypto — hash, encrypt, key gen (no API key needed) |
| 10 | `src/examples/10-keys-management.js` | X3DH key generation + bilateral agreement (local only) |
| 11 | `src/examples/11-field-encryption.js` | **Field-classified encryption** — mutable + immutable + hashable; partial updates |
| 12 | `src/examples/12-keys-full-lifecycle.js` | **Full X3DH lifecycle** — register, fetch bundle, rotate, backup, recover, revoke, audit |

## Run individual examples

```bash
node src/examples/01-anchor-basic.js
node src/examples/02-anchor-hash-only.js
node src/examples/09-local-utilities.js   # no API key needed for this one
# ...etc
```

## Run them all in sequence

```bash
npm run all
```

## What you'll see

Each example prints a clean header, runs the SDK calls, and shows you the actual response data — formatted JSON, status fields, hashes, transaction hashes, etc.

Examples that anchor data on-chain (#01, #03, #04, #05) take 30–60s while the worker batches + anchors on Polygon. The script polls and prints when it's done.

## SDK methods covered

39 of 39 public methods are exercised across these 10 scripts.

| Category | Methods used |
|---|---|
| Anchoring | `anchor`, `anchorPlain`, `anchorHash`, `anchorEncrypted`, `anchorBatch`, `anchorFile` |
| Verification | `verify`, `verifyFile`, `getProof` |
| Records | `getRecord`, `searchRecords`, `updateMutableFields`, `deleteRecord`, `decryptRecord` |
| Batches | `getBatches`, `getBatchDetails`, `getBatch` |
| Ops | `getWebhooks`, `getAnalytics`, `getAnalyticsSummary`, `getRateLimitStatus`, `getHealth` |
| Files | `hashFile`, `getFileUploadInfo` |
| Local utilities | `HashService.computeHash`, `EncryptionService.{encrypt,decrypt,generateKey,validateEncryptionKey}` |
| Key management | `KeyManager.generateKeySet`, `computeX3DH`, `generateX25519KeyPair`, `generateEd25519KeyPair` |

## Cost note

Anchoring costs ~0.012 MATIC (~$0.001) per batch on Polygon Amoy. Running all examples uses ~5–8 batches → less than 1 cent total. Your project wallet pays this from its on-chain balance.
