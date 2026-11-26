import { AESEncryptionKey, aesDecryptAsync, aesEncryptAsync, AESSealedData, getRandomBytesAsync } from 'expo-crypto';
import { getDocumentEncryptionKey } from './keyManagement';

export async function encryptBytes(plaintext: Uint8Array, key: AESEncryptionKey, associatedData: Uint8Array): Promise<Uint8Array> {
  const sealed = await aesEncryptAsync(plaintext, key, { additionalData: associatedData });
  return await sealed.combined('bytes') as Uint8Array;
}

export async function decryptBytes(ciphertext: Uint8Array, key: AESEncryptionKey, associatedData: Uint8Array): Promise<Uint8Array> {
  const sealed = AESSealedData.fromCombined(ciphertext);
  const decrypted = await aesDecryptAsync(sealed, key, { additionalData: associatedData, output: 'bytes' });
  if (!(decrypted instanceof Uint8Array)) throw new Error('Authenticated decryption returned an invalid result.');
  return decrypted;
}

export async function encryptDocumentBytes(plaintext: Uint8Array, documentId: string): Promise<Uint8Array> {
  return encryptBytes(plaintext, await getDocumentEncryptionKey(), new TextEncoder().encode(`DocVault:file:v1:${documentId}`));
}

export async function decryptDocumentBytes(ciphertext: Uint8Array, documentId: string): Promise<Uint8Array> {
  return decryptBytes(ciphertext, await getDocumentEncryptionKey(), new TextEncoder().encode(`DocVault:file:v1:${documentId}`));
}

export async function verifyAesGcmRuntime(): Promise<void> {
  const key = await AESEncryptionKey.generate(256);
  const plaintext = await getRandomBytesAsync(32);
  const aad = new TextEncoder().encode('DocVault cryptographic self-check v1');
  const sealed = await encryptBytes(plaintext, key, aad);
  const recovered = await decryptBytes(sealed, key, aad);
  if (plaintext.length !== recovered.length || plaintext.some((byte, index) => byte !== recovered[index])) {
    throw new Error('AES-GCM runtime verification failed.');
  }
}
