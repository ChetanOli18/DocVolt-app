import { AESEncryptionKey } from 'expo-crypto';
import { wrapMasterKey, unwrapMasterKey, rewrapMasterKey, type WrappedMasterKeyRecord } from './masterKeyWrapping';
import * as SecureStore from 'expo-secure-store';
import { hkdf } from '@noble/hashes/hkdf.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { utf8ToBytes } from '@noble/hashes/utils.js';

const MASTER_KEY_ID = 'docvault.master-key.v1';
const BIOMETRIC_MASTER_KEY_ID = 'docvault.biometric-master-key.v1';
const HKDF_SALT = utf8ToBytes('DocVault key separation v1');
let activeMasterHex: string | null = null;

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function readMasterKeyHex(biometric = false): Promise<string | null> {
  const keyId = biometric ? BIOMETRIC_MASTER_KEY_ID : MASTER_KEY_ID;
  const value = await SecureStore.getItemAsync(keyId, biometric ? {
    requireAuthentication: true,
    authenticationPrompt: 'Unlock your DocVault encryption key',
  } : { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
  if (value !== null && !/^[a-f0-9]{64}$/i.test(value)) throw new Error('Stored DocVault key material is invalid.');
  return value;
}

export async function createMasterKey(): Promise<string> {
  const existing = await SecureStore.getItemAsync(MASTER_KEY_ID);
  if (existing) return existing;
  const generated = await AESEncryptionKey.generate(256);
  const keyHex = await generated.encoded('hex');
  await SecureStore.setItemAsync(MASTER_KEY_ID, keyHex, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
  return keyHex;
}

export async function setActiveMasterKey(keyHex: string): Promise<void> {
  if (!/^[a-f0-9]{64}$/i.test(keyHex)) throw new Error('Stored DocVault key material is invalid.');
  // Import once to verify it is a supported AES-256 key before activating it.
  await AESEncryptionKey.import(keyHex, 'hex');
  activeMasterHex = keyHex;
}


export function clearActiveMasterKey(): void { activeMasterHex = null; }

export function getActiveMasterKeyHex(): string | null { return activeMasterHex; }


async function deriveKey(context: string): Promise<Uint8Array> {
  if (!activeMasterHex) throw new Error('Unlock DocVault before accessing encryption keys.');
  const master = await AESEncryptionKey.import(activeMasterHex, 'hex');
  const masterBytes = await master.bytes();
  return hkdf(sha256, masterBytes, HKDF_SALT, utf8ToBytes(`DocVault/${context}/v1`), 32);
}

export async function getDocumentEncryptionKey(): Promise<AESEncryptionKey> {
  return AESEncryptionKey.import(await deriveKey('document-file'));
}

export async function getDatabaseEncryptionKeyHex(): Promise<string> {
  return toHex(await deriveKey('sqlite-database'));
}

export async function saveBiometricKeyCopy(): Promise<void> {
  if (!activeMasterHex) throw new Error('Unlock DocVault before enabling biometrics.');
  await SecureStore.setItemAsync(BIOMETRIC_MASTER_KEY_ID, activeMasterHex, {
    requireAuthentication: true,
    authenticationPrompt: 'Confirm biometric access for DocVault',
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function removeBiometricKeyCopy(): Promise<void> {
  await SecureStore.deleteItemAsync(BIOMETRIC_MASTER_KEY_ID);
}

export async function hasBiometricKeyCopy(): Promise<boolean> {
  return (await SecureStore.getItemAsync(BIOMETRIC_MASTER_KEY_ID)) !== null;
}

export async function hasMasterKey(): Promise<boolean> {
  return (await SecureStore.getItemAsync(MASTER_KEY_ID)) !== null;
}

