/**
 * 10 — Key management (X3DH key registration + bundle retrieval)
 *
 * Advanced feature for E2E messaging-style flows. Lets two users derive
 * a shared secret via the Signal Protocol's X3DH algorithm (X25519 +
 * Ed25519, signed pre-keys, one-time pre-keys).
 *
 * NOTE: This is for ADVANCED users building secure messaging on top of
 * Anchora. If you just want to anchor data hashes, you don't need this.
 *
 * Run: node src/examples/10-keys-management.js
 */

import { client, pp } from '../client.js';
import { KeyManager } from '@anchora/sdk';

console.log('━━━ 10. Key management (X3DH) ━━━\n');

const km = new KeyManager({});

// 1. Generate a complete key set LOCALLY (private keys never leave the client)
console.log('— Generating Alice\'s key set locally —');
const aliceKeys = km.generateKeySet(20); // 20 one-time pre-keys
console.log('  identityKey (Ed25519):', aliceKeys.registrationPayload.identityKey.slice(0, 24) + '…');
console.log('  signedPreKey (X25519):', aliceKeys.registrationPayload.signedPreKey.publicKey.slice(0, 24) + '…');
console.log('  signature (Ed25519):  ', aliceKeys.registrationPayload.signedPreKey.signature.slice(0, 24) + '…');
console.log('  oneTimePreKeys:       ', aliceKeys.registrationPayload.oneTimePreKeys.length + ' keys');
console.log('  privateKeys held LOCALLY (never sent to server)');

// 2. Register the PUBLIC keys with Anchora (so others can fetch your bundle)
console.log('\n— Registering Alice\'s public keys with Anchora —');
console.log('  (skipping live API call — uncomment below to actually register)');
console.log(`
  await client.keys.register({
    userId: 'alice@example.com',
    deviceId: 'device-1',
    keys: aliceKeys.registrationPayload,
  });
`);

// 3. Bilateral X3DH agreement — Alice + Bob derive the same shared secret
console.log('— X3DH bilateral agreement (Alice ↔ Bob, all local crypto) —');
const bobKeys = km.generateKeySet(20);
const aliceEphemeral = km.generateX25519KeyPair();

const aliceShared = km.computeX3DH(
  aliceKeys.privateKeys.identityKey,
  aliceEphemeral.privateKey,
  {
    identityKey:  bobKeys.registrationPayload.identityKey,
    signedPreKey: bobKeys.registrationPayload.signedPreKey.publicKey,
    oneTimePreKey: bobKeys.registrationPayload.oneTimePreKeys[0].publicKey,
  }
);

console.log('  Alice\'s shared secret:', aliceShared.slice(0, 16) + '…');
console.log('  → Use this with AES-256-GCM to encrypt messages between Alice + Bob');

console.log('\n📋 Full E2E messaging flow (not in this demo):');
console.log('   1. Alice + Bob each register their public keys via client.keys.register()');
console.log('   2. Alice fetches Bob\'s key bundle via client.keys.getBundle(\'bob@example.com\')');
console.log('   3. Alice computes X3DH → shared secret');
console.log('   4. Alice encrypts message with shared secret, sends to Bob');
console.log('   5. Bob fetches Alice\'s ephemeral key + computes the same shared secret');
console.log('   6. Bob decrypts');

console.log('\n━━━ done ━━━');
