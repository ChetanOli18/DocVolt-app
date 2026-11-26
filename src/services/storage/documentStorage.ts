/**
 * documentStorage.ts
 *
 * Uses the expo-file-system SDK 58 OOP API: File, Directory, Paths.
 *
 * SECURITY NOTE:
 * Files are stored in the application's private document directory.
 * They are NOT exposed to external apps, Downloads, or public storage.
 * New document records are encrypted before being committed. This module
 * handles temporary staging and legacy plaintext migration only.
 *
 * DATA PERSISTENCE:
 * SQLite stores each document's metadata and its permanent private file URI.
 */

import { Directory, File, FileMode, Paths } from 'expo-file-system';
import * as LegacyFileSystem from 'expo-file-system/legacy';

const APP_DOCS_DIR_NAME = 'docvault_documents';

export interface StoredFileInfo {
  storedUri: string;
  fileName: string;
  fileSizeBytes: number;
}

export interface StorageResult {
  success: boolean;
  data?: StoredFileInfo;
  error?: string;
}

function getDocumentsDirectory(): Directory {
  return new Directory(Paths.document, APP_DOCS_DIR_NAME);
}

async function copyFileByStream(sourceFile: File, destinationFile: File): Promise<void> {
  const sourceHandle = sourceFile.open(FileMode.ReadOnly);
  let destinationHandle;
  try {
    destinationFile.create();
    destinationHandle = destinationFile.open(FileMode.WriteOnly);
    let copiedBytes = 0;
    while (true) {
      const chunk = await sourceHandle.readBytes(64 * 1024);
      if (chunk.length === 0) break;
      await destinationHandle.writeBytes(chunk);
      copiedBytes += chunk.length;
    }
    if (copiedBytes === 0) throw new Error('The selected PDF is empty or cannot be read.');
  } finally {
    destinationHandle?.close();
    sourceHandle.close();
  }
}

/**
 * Ensures the private documents directory exists.
 */
export async function ensureDocumentsDirectoryExists(): Promise<void> {
  const dir = getDocumentsDirectory();
  if (!dir.exists) {
    dir.create();
  }
}

/**
 * Generates a unique internal file name to avoid collisions.
 * Preserves original file extension for MIME detection.
 */
export function generateUniqueFileName(
  originalName: string,
  documentId: string
): string {
  const ext = originalName.includes('.')
    ? '.' + originalName.split('.').pop()!.toLowerCase()
    : '';
  const sanitized = documentId.replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${sanitized}${ext}`;
}

/**
 * Copies a file picked by the user (or captured by camera) into the
 * application's private document directory.
 *
 * @param sourceUri - URI of the original source file (from picker/camera)
 * @param originalFileName - Display name of the original file
 * @param documentId - Unique document ID used to name the stored file
 * @returns StorageResult with the stored file URI and metadata
 */
export async function copyFileToPrivateStorage(
  sourceUri: string,
  originalFileName: string,
  documentId: string,
  preferLegacyCopy = false
): Promise<StorageResult> {
  try {
    await ensureDocumentsDirectoryExists();

    const uniqueFileName = generateUniqueFileName(originalFileName, documentId);
    const docsDir = getDocumentsDirectory();
    const destFile = new File(docsDir, uniqueFileName);

    const sourceFile = new File(sourceUri);

    // A generated name must never overwrite an existing document.
    if (destFile.exists) {
      return { success: false, error: 'A storage name collision occurred. Please try saving again.' };
    }

    // Android SAF providers may return content:// URIs. Expo SDK 58's
    // documented legacy copyAsync path is the compatible bridge for those
    // provider URIs; the current File API remains the default for file://.
    try {
      if (preferLegacyCopy || sourceUri.startsWith('content://')) {
        await LegacyFileSystem.copyAsync({ from: sourceUri, to: destFile.uri });
      } else {
        await sourceFile.copy(destFile);
      }
    } catch (copyError) {
      // Some Android providers reject copyAsync even though the picked File
      // can be opened. Stream it through the SDK 58 File API as a fallback.
      if (destFile.exists) destFile.delete();
      try {
        await copyFileByStream(sourceFile, destFile);
      } catch (streamError) {
        const message = streamError instanceof Error ? streamError.message : String(copyError);
        return { success: false, error: `PDF copy failed: ${message}` };
      }
    }

    // Verify copy succeeded
    if (!destFile.exists) {
      return { success: false, error: 'File copy verification failed: destination does not exist.' };
    }

    const sizeBytes = destFile.size ?? 0;

    return {
      success: true,
      data: {
        storedUri: destFile.uri,
        fileName: uniqueFileName,
        fileSizeBytes: sizeBytes,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { success: false, error: `Storage error: ${message}` };
  }
}

/**
 * Deletes a stored document file from private storage.
 * Safe to call even if the file does not exist.
 */
export async function deleteStoredFile(storedUri: string): Promise<boolean> {
  try {
    const file = new File(storedUri);
    if (file.exists) {
      file.delete();
    }
    return true;
  } catch {
    return false;
  }
}

export interface PrivateStorageInventory {
  fileCount: number;
  encryptedFileCount: number;
  orphanedEncryptedFileCount: number;
  stagingFileCount: number;
  plaintextDocumentFileCount: number;
}

/** Counts private files without changing or deleting any of them. */
export async function inspectPrivateStorage(referencedUris: ReadonlySet<string>): Promise<PrivateStorageInventory> {
  const directory = getDocumentsDirectory();
  const inventory: PrivateStorageInventory = {
    fileCount: 0,
    encryptedFileCount: 0,
    orphanedEncryptedFileCount: 0,
    stagingFileCount: 0,
    plaintextDocumentFileCount: 0,
  };
  if (!directory.exists) return inventory;

  for (const entry of directory.list()) {
    if (!(entry instanceof File)) continue;
    inventory.fileCount += 1;
    if (entry.name.endsWith('.dvlt')) {
      inventory.encryptedFileCount += 1;
      if (!referencedUris.has(entry.uri)) inventory.orphanedEncryptedFileCount += 1;
    } else if (entry.name.startsWith('stage-')) {
      inventory.stagingFileCount += 1;
    } else if (/\.(pdf|jpe?g|png|webp)$/i.test(entry.name)) {
      inventory.plaintextDocumentFileCount += 1;
    }
  }
  return inventory;
}

/**
 * Checks if a stored file exists and returns its current size.
 * Returns null if the file is not accessible.
 */
export async function getStoredFileInfo(
  storedUri: string
): Promise<{ exists: boolean; sizeBytes: number } | null> {
  try {
    const file = new File(storedUri);
    return {
      exists: file.exists,
      sizeBytes: file.size ?? 0,
    };
  } catch {
    return null;
  }
}

/**
 * Returns the available disk space in bytes.
 */
export function getAvailableDiskSpaceBytes(): number {
  return Paths.availableDiskSpace;
}
