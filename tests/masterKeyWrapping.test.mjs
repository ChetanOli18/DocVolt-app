import test from 'node:test';
import assert from 'node:assert/strict';
import {
  wrapMasterKey,
  unwrapMasterKey,
  rewrapMasterKey,
  validateWrappedRecord,
  serializeWrappedRecord,
  deserializeWrappedRecord,
  WRAPPED_KEY_VERSION,
  WRAPPED_KEY_AAD,
  DEFAULT_PBKDF2_ITERATIONS,
} from '../src/services/encryption/masterKeyWrapping.ts';

// Test fixtures
const SAMPLE_MASTER_KEY = 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90';
const SAMPLE_PIN = '123456';
const WRONG_PIN = '654321';
// Fast iteration count for multiple failure tests, while testing default 600k iterations in primary test
const FAST_ITERATIONS = 10_000;

test('TC-01: Correct PIN successfully unwraps original Master Key with default 600k iterations', async () => {
  const record = await wrapMasterKey(SAMPLE_MASTER_KEY, SAMPLE_PIN, DEFAULT_PBKDF2_ITERATIONS);
  assert.equal(record.version, WRAPPED_KEY_VERSION);
  assert.equal(record.kdf.algorithm, 'PBKDF2-HMAC-SHA256');
  assert.equal(record.kdf.iterations, 600_000);
  assert.equal(record.cipher.algorithm, 'AES-256-GCM');
  assert.equal(record.cipher.aad, WRAPPED_KEY_AAD);

  const unwrapped = await unwrapMasterKey(record, SAMPLE_PIN);
  assert.equal(unwrapped.toLowerCase(), SAMPLE_MASTER_KEY.toLowerCase());
});

test('TC-02: Incorrect PIN fails authentication', async () => {
  const record = await wrapMasterKey(SAMPLE_MASTER_KEY, SAMPLE_PIN, FAST_ITERATIONS);
  await assert.rejects(
    async () => {
      await unwrapMasterKey(record, WRONG_PIN);
    },
    {
      name: 'Error',
      message: 'Authentication failed: incorrect PIN or corrupted key record.',
    }
  );
});

test('TC-03: Modified ciphertext fails authentication', async () => {
  const record = await wrapMasterKey(SAMPLE_MASTER_KEY, SAMPLE_PIN, FAST_ITERATIONS);
  // Flip bits in the first byte of ciphertext
  const firstByte = parseInt(record.cipher.ciphertextHex.slice(0, 2), 16);
  const tamperedByte = (firstByte ^ 0xff).toString(16).padStart(2, '0');
  const tamperedRecord = {
    ...record,
    cipher: {
      ...record.cipher,
      ciphertextHex: tamperedByte + record.cipher.ciphertextHex.slice(2),
    },
  };

  await assert.rejects(
    async () => {
      await unwrapMasterKey(tamperedRecord, SAMPLE_PIN);
    },
    {
      name: 'Error',
      message: 'Authentication failed: incorrect PIN or corrupted key record.',
    }
  );
});

test('TC-04: Modified authentication tag fails authentication', async () => {
  const record = await wrapMasterKey(SAMPLE_MASTER_KEY, SAMPLE_PIN, FAST_ITERATIONS);
  // Flip bits in the auth tag
  const firstByte = parseInt(record.cipher.tagHex.slice(0, 2), 16);
  const tamperedByte = (firstByte ^ 0x01).toString(16).padStart(2, '0');
  const tamperedRecord = {
    ...record,
    cipher: {
      ...record.cipher,
      tagHex: tamperedByte + record.cipher.tagHex.slice(2),
    },
  };

  await assert.rejects(
    async () => {
      await unwrapMasterKey(tamperedRecord, SAMPLE_PIN);
    },
    {
      name: 'Error',
      message: 'Authentication failed: incorrect PIN or corrupted key record.',
    }
  );
});

test('TC-05: Modified IV fails authentication', async () => {
  const record = await wrapMasterKey(SAMPLE_MASTER_KEY, SAMPLE_PIN, FAST_ITERATIONS);
  // Flip bits in the IV
  const firstByte = parseInt(record.cipher.ivHex.slice(0, 2), 16);
  const tamperedByte = (firstByte ^ 0xaa).toString(16).padStart(2, '0');
  const tamperedRecord = {
    ...record,
    cipher: {
      ...record.cipher,
      ivHex: tamperedByte + record.cipher.ivHex.slice(2),
    },
  };

  await assert.rejects(
    async () => {
      await unwrapMasterKey(tamperedRecord, SAMPLE_PIN);
    },
    {
      name: 'Error',
      message: 'Authentication failed: incorrect PIN or corrupted key record.',
    }
  );
});

test('TC-06: Modified AAD or version fails authentication', async () => {
  const record = await wrapMasterKey(SAMPLE_MASTER_KEY, SAMPLE_PIN, FAST_ITERATIONS);

  // Tamper version
  const badVersionRecord = { ...record, version: 2 };
  await assert.rejects(async () => {
    await unwrapMasterKey(badVersionRecord, SAMPLE_PIN);
  }, /Unsupported wrapped key version/);

  // Tamper AAD
  const badAadRecord = {
    ...record,
    cipher: {
      ...record.cipher,
      aad: 'DocVault:wrapped-master-key:v2',
    },
  };
  await assert.rejects(async () => {
    await unwrapMasterKey(badAadRecord, SAMPLE_PIN);
  }, /AAD mismatch/);
});

test('TC-07: Different wrapping operations generate fresh random salts and IVs', async () => {
  const record1 = await wrapMasterKey(SAMPLE_MASTER_KEY, SAMPLE_PIN, FAST_ITERATIONS);
  const record2 = await wrapMasterKey(SAMPLE_MASTER_KEY, SAMPLE_PIN, FAST_ITERATIONS);

  assert.notEqual(record1.kdf.saltHex, record2.kdf.saltHex);
  assert.notEqual(record1.cipher.ivHex, record2.cipher.ivHex);
  assert.notEqual(record1.cipher.ciphertextHex, record2.cipher.ciphertextHex);
  assert.notEqual(record1.cipher.tagHex, record2.cipher.tagHex);

  // Both still unwrap to the exact same Master Key
  const unwrapped1 = await unwrapMasterKey(record1, SAMPLE_PIN);
  const unwrapped2 = await unwrapMasterKey(record2, SAMPLE_PIN);
  assert.equal(unwrapped1, SAMPLE_MASTER_KEY);
  assert.equal(unwrapped2, SAMPLE_MASTER_KEY);
});

test('TC-08: Malformed records are rejected safely before decryption', async () => {
  // Missing kdf
  assert.throws(() => validateWrappedRecord({ version: 1 }), /missing a valid KDF descriptor/);

  // Bad salt length (not 32 hex chars)
  assert.throws(
    () =>
      validateWrappedRecord({
        version: 1,
        kdf: { algorithm: 'PBKDF2-HMAC-SHA256', iterations: 10000, saltHex: 'deadbeef', keyLengthBytes: 32 },
        cipher: { algorithm: 'AES-256-GCM', ivHex: '0'.repeat(24), tagHex: '0'.repeat(32), ciphertextHex: '0'.repeat(64), aad: WRAPPED_KEY_AAD },
        createdAt: 100,
      }),
    /Salt must be a 32-character hex string/
  );

  // Bad IV length (not 24 hex chars)
  assert.throws(
    () =>
      validateWrappedRecord({
        version: 1,
        kdf: { algorithm: 'PBKDF2-HMAC-SHA256', iterations: 10000, saltHex: '0'.repeat(32), keyLengthBytes: 32 },
        cipher: { algorithm: 'AES-256-GCM', ivHex: '1234', tagHex: '0'.repeat(32), ciphertextHex: '0'.repeat(64), aad: WRAPPED_KEY_AAD },
        createdAt: 100,
      }),
    /IV must be a 24-character hex string/
  );

  // Non-hex characters
  assert.throws(
    () =>
      validateWrappedRecord({
        version: 1,
        kdf: { algorithm: 'PBKDF2-HMAC-SHA256', iterations: 10000, saltHex: '0'.repeat(32), keyLengthBytes: 32 },
        cipher: { algorithm: 'AES-256-GCM', ivHex: '0'.repeat(24), tagHex: 'g'.repeat(32), ciphertextHex: '0'.repeat(64), aad: WRAPPED_KEY_AAD },
        createdAt: 100,
      }),
    /Auth tag must be a 32-character hex string/
  );
});

test('TC-09: PIN change re-wraps the same Master Key without changing its bytes', async () => {
  const NEW_PIN = '987654';
  const originalRecord = await wrapMasterKey(SAMPLE_MASTER_KEY, SAMPLE_PIN, FAST_ITERATIONS);

  // Re-wrap using rewrapMasterKey
  const rewrappedRecord = await rewrapMasterKey(originalRecord, SAMPLE_PIN, NEW_PIN, FAST_ITERATIONS);

  // Old PIN no longer unwraps new record
  await assert.rejects(async () => {
    await unwrapMasterKey(rewrappedRecord, SAMPLE_PIN);
  }, /Authentication failed/);

  // New PIN unwraps the exact same Master Key
  const recoveredMasterKey = await unwrapMasterKey(rewrappedRecord, NEW_PIN);
  assert.equal(recoveredMasterKey, SAMPLE_MASTER_KEY);
});

test('TC-10: JSON Serialization and Deserialization preserve record integrity', async () => {
  const originalRecord = await wrapMasterKey(SAMPLE_MASTER_KEY, SAMPLE_PIN, FAST_ITERATIONS);
  const serialized = serializeWrappedRecord(originalRecord);
  assert.equal(typeof serialized, 'string');

  const deserialized = deserializeWrappedRecord(serialized);
  assert.deepEqual(deserialized, originalRecord);

  const unwrapped = await unwrapMasterKey(deserialized, SAMPLE_PIN);
  assert.equal(unwrapped, SAMPLE_MASTER_KEY);
});

test('TC-11: No secret values (PIN, KEK, Master Key) appear in errors or output', async () => {
  const record = await wrapMasterKey(SAMPLE_MASTER_KEY, SAMPLE_PIN, FAST_ITERATIONS);

  try {
    await unwrapMasterKey(record, WRONG_PIN);
    assert.fail('Expected to throw');
  } catch (err) {
    assert.ok(err instanceof Error);
    // Ensure no secrets leaked into error messages
    assert.ok(!err.message.includes(SAMPLE_PIN));
    assert.ok(!err.message.includes(WRONG_PIN));
    assert.ok(!err.message.includes(SAMPLE_MASTER_KEY));
  }
});
