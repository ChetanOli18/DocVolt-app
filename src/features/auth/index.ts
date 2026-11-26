import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { pbkdf2 } from 'react-native-quick-crypto';
import type { AutoLockDuration } from '../../services/encryption/encryption.types';

const PIN_KEY = 'docvault.pin-verifier.v1';
const ATTEMPTS_KEY = 'docvault.pin-attempts.v1';
const PREFERENCES_KEY = 'docvault.security-preferences.v1';
const PIN_ITERATIONS = 600_000;
const PIN_LENGTH = 6;

type PinRecord = { salt: string; verifier: string; iterations: number };
export interface SecurityPreferences {
  biometricEnabled: boolean;
  autoLockDuration: AutoLockDuration;
  hideAppPreview: boolean;
}
const DEFAULT_PREFERENCES: SecurityPreferences = { biometricEnabled: false, autoLockDuration: 'immediate', hideAppPreview: true };

function toHex(bytes: Uint8Array): string { return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(''); }
function fromHex(value: string): Uint8Array { return Uint8Array.from(value.match(/.{2}/g)?.map((byte) => parseInt(byte, 16)) ?? []); }
function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) mismatch |= a[i] ^ b[i];
  return mismatch === 0;
}
function validPin(pin: string): boolean { return /^\d{6}$/.test(pin); }

function derivePinVerifier(pin: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    pbkdf2(pin, salt, iterations, 32, 'sha256', (error, derivedKey) => {
      if (error) {
        reject(error);
      } else if (!derivedKey) {
        reject(new Error('Native PIN verification did not return a key.'));
      } else {
        resolve(Uint8Array.from(derivedKey));
      }
    });
  });
}

export async function hasPinConfigured(): Promise<boolean> { return (await SecureStore.getItemAsync(PIN_KEY)) !== null; }

export async function setPin(pin: string): Promise<void> {
  if (!validPin(pin)) throw new Error('PIN must contain exactly 6 digits.');
  const salt = await Crypto.getRandomBytesAsync(16);
  const verifier = await derivePinVerifier(pin, salt, PIN_ITERATIONS);
  const record: PinRecord = { salt: toHex(salt), verifier: toHex(verifier), iterations: PIN_ITERATIONS };
  await SecureStore.setItemAsync(PIN_KEY, JSON.stringify(record), { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
  await SecureStore.deleteItemAsync(ATTEMPTS_KEY);
}

export async function verifyPin(pin: string): Promise<{ valid: boolean; retryAfterMs: number }> {
  if (!validPin(pin)) return { valid: false, retryAfterMs: 0 };
  const raw = await SecureStore.getItemAsync(PIN_KEY);
  if (!raw) throw new Error('No PIN is configured.');
  let record: PinRecord;
  try { record = JSON.parse(raw) as PinRecord; } catch { throw new Error('The saved PIN verifier is damaged.'); }
  if (!/^[a-f\d]{32}$/i.test(record.salt) || !/^[a-f\d]{64}$/i.test(record.verifier) || record.iterations !== PIN_ITERATIONS) {
    throw new Error('The saved PIN verifier is invalid.');
  }
  const attemptRaw = await SecureStore.getItemAsync(ATTEMPTS_KEY);
  const attempts = attemptRaw ? JSON.parse(attemptRaw) as { count: number; lockedUntil: number } : { count: 0, lockedUntil: 0 };
  const retryAfterMs = Math.max(0, attempts.lockedUntil - Date.now());
  if (retryAfterMs > 0) return { valid: false, retryAfterMs };

  const candidate = await derivePinVerifier(pin, fromHex(record.salt), record.iterations);
  if (constantTimeEqual(candidate, fromHex(record.verifier))) {
    await SecureStore.deleteItemAsync(ATTEMPTS_KEY);
    return { valid: true, retryAfterMs: 0 };
  }

  const count = attempts.count + 1;
  const delay = count < 3 ? 0 : Math.min(5 * 60_000, 2_000 * (2 ** Math.min(count - 3, 8)));
  await SecureStore.setItemAsync(ATTEMPTS_KEY, JSON.stringify({ count, lockedUntil: Date.now() + delay }));
  return { valid: false, retryAfterMs: delay };
}

export async function removePin(): Promise<void> {
  await SecureStore.deleteItemAsync(PIN_KEY);
  await SecureStore.deleteItemAsync(ATTEMPTS_KEY);
}

export async function getSecurityPreferences(): Promise<SecurityPreferences> {
  const raw = await SecureStore.getItemAsync(PREFERENCES_KEY);
  if (!raw) return DEFAULT_PREFERENCES;
  try { return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) as Partial<SecurityPreferences> }; }
  catch { return DEFAULT_PREFERENCES; }
}

export async function saveSecurityPreferences(preferences: SecurityPreferences): Promise<void> {
  await SecureStore.setItemAsync(PREFERENCES_KEY, JSON.stringify(preferences));
}
