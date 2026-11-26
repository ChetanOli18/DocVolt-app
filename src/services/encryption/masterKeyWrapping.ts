/**
 * masterKeyWrapping.ts
 *
 * DocVault Phase 1A: Isolated Master Key Wrapping Core Service.
 *
 * Implements authenticated key wrapping and unwrapping for the 256-bit random
 * Master Key using a PIN-derived Key Encryption Key (KEK).
 *
 * Cryptographic Specifications:
 * - KDF: PBKDF2-HMAC-SHA256 (configurable, default 600,000 iterations)
 * - Salt: 16 cryptographically random bytes (fresh per wrapping)
 * - KEK: 32 bytes (256-bit)
 * - AEAD Cipher: AES-256-GCM
 * - IV / Nonce: 12 cryptographically random bytes (fresh per wrapping)
 * - Tag: 16 bytes (128-bit authentication tag)
 * - AAD: "DocVault:wrapped-master-key:v1"
 *
 * Security Guarantees:
 * - Zero plaintext master key or KEK persistence.
 * - Authenticated decryption serves as cryptographic PIN verification.
 * - Constant-time memory scrubbing for sensitive intermediate buffers.
 * - Complete input validation (lengths, hex encoding, version, algorithm).
 */

export const WRAPPED_KEY_VERSION = 1 as const;
export const WRAPPED_KEY_AAD = 'DocVault:wrapped-master-key:v1' as const;
export const DEFAULT_PBKDF2_ITERATIONS = 600_000;
export const MIN_PBKDF2_ITERATIONS = 10_000;
export const MAX_PBKDF2_ITERATIONS = 5_000_000;

export const SALT_BYTE_LENGTH = 16;
export const IV_BYTE_LENGTH = 12;
export const TAG_BYTE_LENGTH = 16;
export const MASTER_KEY_BYTE_LENGTH = 32;
export const KEK_BYTE_LENGTH = 32;

export interface WrappedMasterKeyRecord {
  version: 1;
  kdf: {
    algorithm: 'PBKDF2-HMAC-SHA256';
    iterations: number;
    saltHex: string;
    keyLengthBytes: 32;
  };
  cipher: {
    algorithm: 'AES-256-GCM';
    ivHex: string;
    tagHex: string;
    ciphertextHex: string;
    aad: 'DocVault:wrapped-master-key:v1';
  };
  createdAt: number;
}

export interface CryptoBackend {
  getRandomBytes(length: number): Promise<Uint8Array>;
  deriveKey(password: string, salt: Uint8Array, iterations: number, keylen: number): Promise<Uint8Array>;
  encryptAesGcm(
    plaintext: Uint8Array,
    key: Uint8Array,
    iv: Uint8Array,
    aad: Uint8Array
  ): Promise<{ ciphertext: Uint8Array; tag: Uint8Array }>;
  decryptAesGcm(
    ciphertext: Uint8Array,
    key: Uint8Array,
    iv: Uint8Array,
    tag: Uint8Array,
    aad: Uint8Array
  ): Promise<Uint8Array>;
}

function concatBytes(a: Uint8Array, b: Uint8Array): Uint8Array {
  const result = new Uint8Array(a.length + b.length);
  result.set(a, 0);
  result.set(b, a.length);
  return result;
}

export function createNodeCryptoBackend(cryptoModule: any): CryptoBackend {
  return {
    async getRandomBytes(length: number): Promise<Uint8Array> {
      return new Uint8Array(cryptoModule.randomBytes(length));
    },
    async deriveKey(password: string, salt: Uint8Array, iterations: number, keylen: number): Promise<Uint8Array> {
      return new Promise<Uint8Array>((resolve, reject) => {
        cryptoModule.pbkdf2(password, salt, iterations, keylen, 'sha256', (err: Error | null, derived: any) => {
          if (err) {
            reject(err);
          } else {
            resolve(new Uint8Array(derived));
          }
        });
      });
    },
    async encryptAesGcm(
      plaintext: Uint8Array,
      key: Uint8Array,
      iv: Uint8Array,
      aad: Uint8Array
    ): Promise<{ ciphertext: Uint8Array; tag: Uint8Array }> {
      const cipher = cryptoModule.createCipheriv('aes-256-gcm', key, iv);
      cipher.setAAD(aad);
      const ct1 = new Uint8Array(cipher.update(plaintext));
      const ct2 = new Uint8Array(cipher.final());
      const combined = concatBytes(ct1, ct2);
      const tag = new Uint8Array(cipher.getAuthTag());
      return {
        ciphertext: combined,
        tag,
      };
    },
    async decryptAesGcm(
      ciphertext: Uint8Array,
      key: Uint8Array,
      iv: Uint8Array,
      tag: Uint8Array,
      aad: Uint8Array
    ): Promise<Uint8Array> {
      const decipher = cryptoModule.createDecipheriv('aes-256-gcm', key, iv);
      decipher.setAAD(aad);
      decipher.setAuthTag(tag);
      const pt1 = new Uint8Array(decipher.update(ciphertext));
      const pt2 = new Uint8Array(decipher.final());
      return concatBytes(pt1, pt2);
    },
  };
}

let activeBackend: CryptoBackend | null = null;

export function setCryptoBackend(backend: CryptoBackend | null): void {
  activeBackend = backend;
}

export async function getCryptoBackend(): Promise<CryptoBackend> {
  if (activeBackend) {
    return activeBackend;
  }

  // Node.js test environment
  if (typeof process !== 'undefined' && process.versions?.node && !(globalThis as any).nativeCallSyncHook) {
    const nodeCryptoSpecifier = 'node:crypto';
    const nodeCrypto = await import(/* webpackIgnore: true */ nodeCryptoSpecifier);
    activeBackend = createNodeCryptoBackend(nodeCrypto);
    return activeBackend;
  }

  // React Native runtime environment
  try {
    const quickCrypto = await import('react-native-quick-crypto');
    activeBackend = createNodeCryptoBackend(quickCrypto);
    return activeBackend;
  } catch {
    throw new Error('No supported cryptographic backend available for DocVault key wrapping.');
  }
}

export function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function fromHex(value: string, expectedLengthBytes?: number): Uint8Array {
  if (typeof value !== 'string') {
    throw new TypeError('Hex value must be a string.');
  }
  if (!/^[0-9a-fA-F]*$/.test(value) || value.length % 2 !== 0) {
    throw new Error('Invalid hexadecimal encoding.');
  }
  const bytes = new Uint8Array(value.length / 2);
  for (let i = 0; i < value.length; i += 2) {
    bytes[i / 2] = parseInt(value.slice(i, i + 2), 16);
  }
  if (expectedLengthBytes !== undefined && bytes.length !== expectedLengthBytes) {
    throw new Error(`Expected ${expectedLengthBytes} bytes, but got ${bytes.length} bytes.`);
  }
  return bytes;
}

export function validatePin(pin: string): void {
  if (typeof pin !== 'string' || !/^\d{6}$/.test(pin)) {
    throw new Error('PIN must contain exactly 6 digits.');
  }
}

export function validateWrappedRecord(record: unknown): asserts record is WrappedMasterKeyRecord {
  if (!record || typeof record !== 'object') {
    throw new Error('Wrapped record must be a non-null object.');
  }

  const rec = record as Record<string, unknown>;

  if (rec.version !== WRAPPED_KEY_VERSION) {
    throw new Error(`Unsupported wrapped key version: ${String(rec.version)}.`);
  }

  if (!rec.kdf || typeof rec.kdf !== 'object') {
    throw new Error('Record is missing a valid KDF descriptor.');
  }
  const kdf = rec.kdf as Record<string, unknown>;
  if (kdf.algorithm !== 'PBKDF2-HMAC-SHA256') {
    throw new Error(`Unsupported KDF algorithm: ${String(kdf.algorithm)}.`);
  }
  if (
    typeof kdf.iterations !== 'number' ||
    !Number.isInteger(kdf.iterations) ||
    kdf.iterations < MIN_PBKDF2_ITERATIONS ||
    kdf.iterations > MAX_PBKDF2_ITERATIONS
  ) {
    throw new Error(`Invalid KDF iteration count: ${String(kdf.iterations)}.`);
  }
  if (typeof kdf.saltHex !== 'string' || !/^[0-9a-fA-F]{32}$/.test(kdf.saltHex)) {
    throw new Error('Salt must be a 32-character hex string (16 bytes).');
  }
  if (kdf.keyLengthBytes !== KEK_BYTE_LENGTH) {
    throw new Error(`KEK length must be ${KEK_BYTE_LENGTH} bytes.`);
  }

  if (!rec.cipher || typeof rec.cipher !== 'object') {
    throw new Error('Record is missing a valid cipher descriptor.');
  }
  const cipher = rec.cipher as Record<string, unknown>;
  if (cipher.algorithm !== 'AES-256-GCM') {
    throw new Error(`Unsupported cipher algorithm: ${String(cipher.algorithm)}.`);
  }
  if (typeof cipher.ivHex !== 'string' || !/^[0-9a-fA-F]{24}$/.test(cipher.ivHex)) {
    throw new Error('IV must be a 24-character hex string (12 bytes).');
  }
  if (typeof cipher.tagHex !== 'string' || !/^[0-9a-fA-F]{32}$/.test(cipher.tagHex)) {
    throw new Error('Auth tag must be a 32-character hex string (16 bytes).');
  }
  if (typeof cipher.ciphertextHex !== 'string' || !/^[0-9a-fA-F]{64}$/.test(cipher.ciphertextHex)) {
    throw new Error('Ciphertext must be a 64-character hex string (32 bytes).');
  }
  if (cipher.aad !== WRAPPED_KEY_AAD) {
    throw new Error(`AAD mismatch: expected "${WRAPPED_KEY_AAD}".`);
  }

  if (typeof rec.createdAt !== 'number' || !Number.isFinite(rec.createdAt) || rec.createdAt <= 0) {
    throw new Error('Record must contain a valid positive createdAt timestamp.');
  }
}

export function serializeWrappedRecord(record: WrappedMasterKeyRecord): string {
  validateWrappedRecord(record);
  return JSON.stringify(record);
}

export function deserializeWrappedRecord(raw: string): WrappedMasterKeyRecord {
  if (typeof raw !== 'string') {
    throw new TypeError('Raw serialized record must be a string.');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Failed to parse wrapped master key JSON record.');
  }
  validateWrappedRecord(parsed);
  return parsed;
}

/**
 * Wraps an existing 256-bit Master Key with a PIN-derived Key Encryption Key (KEK).
 *
 * @param masterKeyHex 64-character hex string representing the 32-byte Master Key.
 * @param pin User's 6-digit PIN.
 * @param iterations PBKDF2 iteration count (defaults to 600,000).
 * @param customBackend Optional cryptographic backend injection (for testing).
 * @returns WrappedMasterKeyRecord ready for persistent storage.
 */
export async function wrapMasterKey(
  masterKeyHex: string,
  pin: string,
  iterations = DEFAULT_PBKDF2_ITERATIONS,
  customBackend?: CryptoBackend
): Promise<WrappedMasterKeyRecord> {
  validatePin(pin);
  if (typeof masterKeyHex !== 'string' || !/^[0-9a-fA-F]{64}$/.test(masterKeyHex)) {
    throw new Error('Master key must be a 64-character hex string (32 bytes).');
  }
  if (
    typeof iterations !== 'number' ||
    !Number.isInteger(iterations) ||
    iterations < MIN_PBKDF2_ITERATIONS ||
    iterations > MAX_PBKDF2_ITERATIONS
  ) {
    throw new Error(`Iterations must be an integer between ${MIN_PBKDF2_ITERATIONS} and ${MAX_PBKDF2_ITERATIONS}.`);
  }

  const backend = customBackend ?? (await getCryptoBackend());
  const salt = await backend.getRandomBytes(SALT_BYTE_LENGTH);
  const iv = await backend.getRandomBytes(IV_BYTE_LENGTH);

  let kek: Uint8Array | null = null;
  let masterKeyBytes: Uint8Array | null = null;

  try {
    kek = await backend.deriveKey(pin, salt, iterations, KEK_BYTE_LENGTH);
    masterKeyBytes = fromHex(masterKeyHex, MASTER_KEY_BYTE_LENGTH);
    const aad = new TextEncoder().encode(WRAPPED_KEY_AAD);

    const { ciphertext, tag } = await backend.encryptAesGcm(masterKeyBytes, kek, iv, aad);

    const record: WrappedMasterKeyRecord = {
      version: WRAPPED_KEY_VERSION,
      kdf: {
        algorithm: 'PBKDF2-HMAC-SHA256',
        iterations,
        saltHex: toHex(salt),
        keyLengthBytes: KEK_BYTE_LENGTH,
      },
      cipher: {
        algorithm: 'AES-256-GCM',
        ivHex: toHex(iv),
        tagHex: toHex(tag),
        ciphertextHex: toHex(ciphertext),
        aad: WRAPPED_KEY_AAD,
      },
      createdAt: Date.now(),
    };

    validateWrappedRecord(record);
    return record;
  } finally {
    // Scrub sensitive intermediate buffers
    if (kek) kek.fill(0);
    if (masterKeyBytes) masterKeyBytes.fill(0);
  }
}

/**
 * Unwraps a WrappedMasterKeyRecord using the user's PIN.
 *
 * @param record Authenticated WrappedMasterKeyRecord.
 * @param pin User's 6-digit PIN.
 * @param customBackend Optional cryptographic backend injection.
 * @returns 64-character hex string representing the decrypted Master Key.
 * @throws Error if authentication fails (incorrect PIN or corrupted record).
 */
export async function unwrapMasterKey(
  record: WrappedMasterKeyRecord,
  pin: string,
  customBackend?: CryptoBackend
): Promise<string> {
  validatePin(pin);
  validateWrappedRecord(record);

  const backend = customBackend ?? (await getCryptoBackend());
  const salt = fromHex(record.kdf.saltHex, SALT_BYTE_LENGTH);
  const iv = fromHex(record.cipher.ivHex, IV_BYTE_LENGTH);
  const tag = fromHex(record.cipher.tagHex, TAG_BYTE_LENGTH);
  const ciphertext = fromHex(record.cipher.ciphertextHex, MASTER_KEY_BYTE_LENGTH);
  const aad = new TextEncoder().encode(record.cipher.aad);

  let kek: Uint8Array | null = null;
  let decryptedBytes: Uint8Array | null = null;

  try {
    kek = await backend.deriveKey(pin, salt, record.kdf.iterations, record.kdf.keyLengthBytes);

    try {
      decryptedBytes = await backend.decryptAesGcm(ciphertext, kek, iv, tag, aad);
    } catch {
      throw new Error('Authentication failed: incorrect PIN or corrupted key record.');
    }

    if (decryptedBytes.length !== MASTER_KEY_BYTE_LENGTH) {
      throw new Error('Decrypted master key has invalid length.');
    }

    const masterKeyHex = toHex(decryptedBytes);
    return masterKeyHex;
  } finally {
    if (kek) kek.fill(0);
    if (decryptedBytes) decryptedBytes.fill(0);
  }
}

/**
 * Safely re-wraps the same Master Key under a new PIN without modifying
 * the underlying Master Key bytes.
 */
export async function rewrapMasterKey(
  record: WrappedMasterKeyRecord,
  currentPin: string,
  newPin: string,
  iterations = DEFAULT_PBKDF2_ITERATIONS,
  customBackend?: CryptoBackend
): Promise<WrappedMasterKeyRecord> {
  validatePin(newPin);
  const masterKeyHex = await unwrapMasterKey(record, currentPin, customBackend);
  try {
    return await wrapMasterKey(masterKeyHex, newPin, iterations, customBackend);
  } finally {
    // string will be garbage collected
  }
}
