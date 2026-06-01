/**
 * Shared Anchora SDK client setup.
 *
 * Every example file imports `client` from here so we don't repeat the
 * boilerplate. Reads ANCHORA_API_KEY + ANCHORA_PROJECT_ID from .env.
 */

import 'dotenv/config';
import { AnchoraClient } from '@anchora/sdk';

if (!process.env.ANCHORA_API_KEY) {
  console.error('❌ Missing ANCHORA_API_KEY in .env');
  process.exit(1);
}
if (!process.env.ANCHORA_PROJECT_ID) {
  console.error('❌ Missing ANCHORA_PROJECT_ID in .env');
  process.exit(1);
}

export const client = new AnchoraClient({
  apiKey: process.env.ANCHORA_API_KEY,
  projectId: process.env.ANCHORA_PROJECT_ID,
  // baseURL defaults to https://api.anchora.co.in; override for local dev:
  //   ANCHORA_BASE_URL=http://localhost:4000 in .env
  baseURL: process.env.ANCHORA_BASE_URL || undefined,
});

/**
 * Tiny helper: poll the proof endpoint until the record's status is ANCHORED
 * (or until we run out of patience). Useful for examples that want to show
 * the end-to-end "queued → batched → anchored on-chain" lifecycle.
 */
export async function waitForAnchored(hash, maxWaitSeconds = 90) {
  const start = Date.now();
  while ((Date.now() - start) / 1000 < maxWaitSeconds) {
    try {
      const proof = await client.getProof(hash);
      if (proof.status === 'ANCHORED') return proof;
    } catch (_) {
      // 404 while still queued is normal — keep polling
    }
    await new Promise(r => setTimeout(r, 5000));
  }
  throw new Error(`Hash ${hash} did not reach ANCHORED within ${maxWaitSeconds}s`);
}

/**
 * Format helper for printing JSON nicely.
 */
export const pp = (obj) => console.log(JSON.stringify(obj, null, 2));
