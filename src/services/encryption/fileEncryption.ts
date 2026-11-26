import { Directory, File, Paths } from 'expo-file-system';
import { decryptDocumentBytes, encryptDocumentBytes } from './encryptionService';
import type { EncryptedFileResult } from './encryption.types';

const FILE_DIRECTORY = 'docvault_documents';
const FILE_MAGIC = new Uint8Array([0x44, 0x56, 0x4c, 0x54, 0x00, 0x01, 0x0d, 0x0a]); // DVLT, v1

export function getEncryptedFileUri(documentId: string): string {
  const safeId = documentId.replace(/[^a-zA-Z0-9_-]/g, '_');
  return new File(new Directory(Paths.document, FILE_DIRECTORY), `secure-${safeId}.dvlt`).uri;
}

function makeHeader(data: Uint8Array): Uint8Array {
  const result = new Uint8Array(FILE_MAGIC.length + data.length);
  result.set(FILE_MAGIC, 0);
  result.set(data, FILE_MAGIC.length);
  return result;
}

function hasHeader(data: Uint8Array): boolean {
  return data.length > FILE_MAGIC.length && FILE_MAGIC.every((byte, index) => data[index] === byte);
}

function equalBytes(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i += 1) diff |= left[i] ^ right[i];
  return diff === 0;
}

export async function decryptEncryptedFile(uri: string, documentId: string): Promise<Uint8Array> {
  const file = new File(uri);
  if (!file.exists) throw new Error('Encrypted document file is missing.');
  const encrypted = await file.bytes();
  if (!hasHeader(encrypted)) throw new Error('Encrypted document format is invalid.');
  // AES-GCM verifies the full document and AAD before returning any plaintext.
  return decryptDocumentBytes(encrypted.slice(FILE_MAGIC.length), documentId);
}

/** Encrypt, persist, read back, and authenticate a file before returning its URI. */
export async function encryptFileToPrivateStorage(sourceUri: string, documentId: string): Promise<EncryptedFileResult> {
  const directory = new Directory(Paths.document, FILE_DIRECTORY);
  if (!directory.exists) directory.create();
  const destination = new File(getEncryptedFileUri(documentId));
  const source = new File(sourceUri);
  const plaintext = await source.bytes();
  if (destination.exists) {
    // Resume after a process interruption only when the existing authenticated
    // output decrypts to exactly the still-preserved source file.
    const resumed = await decryptEncryptedFile(destination.uri, documentId);
    if (!equalBytes(plaintext, resumed)) throw new Error('An existing encrypted migration file does not match its source.');
    return { uri: destination.uri, plaintextSizeBytes: plaintext.length };
  }
  let created = false;
  try {
    const encrypted = makeHeader(await encryptDocumentBytes(plaintext, documentId));
    destination.create();
    created = true;
    await destination.write(encrypted);
    const verified = await decryptEncryptedFile(destination.uri, documentId);
    if (!equalBytes(plaintext, verified)) throw new Error('Encrypted document verification failed.');
    return { uri: destination.uri, plaintextSizeBytes: plaintext.length };
  } catch (error) {
    if (created && destination.exists) {
      try { destination.delete(); } catch { /* retain best-effort cleanup semantics */ }
    }
    throw error;
  }
}

export async function removeEncryptedFile(uri: string): Promise<void> {
  const file = new File(uri);
  if (file.exists) file.delete();
}
