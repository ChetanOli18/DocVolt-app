import test from 'node:test';
import assert from 'node:assert/strict';
import { assessDocumentFileEncryption } from '../src/features/documents/storageIntegrity.ts';

test('empty vault is not reported as verified', () => {
  assert.equal(assessDocumentFileEncryption([]), 'not-verified');
});

test('all present encrypted files must authenticate to be verified', () => {
  assert.equal(
    assessDocumentFileEncryption([
      { encrypted: true, exists: true, authenticated: true },
      { encrypted: true, exists: true, authenticated: true },
    ]),
    'verified',
  );
});

test('plaintext, missing, and unauthenticated files are never reported as verified', () => {
  assert.equal(
    assessDocumentFileEncryption([{ encrypted: false, exists: true, authenticated: false }]),
    'not-enabled',
  );
  assert.equal(
    assessDocumentFileEncryption([{ encrypted: true, exists: false, authenticated: false }]),
    'failed',
  );
  assert.equal(
    assessDocumentFileEncryption([{ encrypted: true, exists: true, authenticated: false }]),
    'failed',
  );
  assert.equal(
    assessDocumentFileEncryption([
      { encrypted: true, exists: true, authenticated: true },
      { encrypted: false, exists: true, authenticated: false },
    ]),
    'failed',
  );
});
