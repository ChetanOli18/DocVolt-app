import type { SQLiteDatabase } from 'expo-sqlite';
import { Directory, File, Paths } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';
import { databaseFile, LEGACY_DATABASE_NAME } from './index';
import { decryptEncryptedFile, encryptFileToPrivateStorage } from '../services/encryption/fileEncryption';

type LegacyDocumentRow = { id: string; file_uri: string; encryption_version: number };
type MigrationMarker = { document_id: string; original_file_uri: string; encrypted_file_uri: string };
const DB_MIGRATION_STATE = 'docvault.database-migration.v1';

async function deleteUri(uri: string): Promise<void> {
  const file = new File(uri);
  const privateDirectory = new Directory(Paths.document, 'docvault_documents');
  const privatePrefix = `${privateDirectory.uri.replace(/\/+$/, '')}/`;
  if (!file.uri.startsWith(privatePrefix)) throw new Error('Refusing to remove a file outside DocVault private storage.');
  if (file.exists) file.delete();
}

export async function migrateLegacyDocumentFiles(db: SQLiteDatabase): Promise<void> {
  const markers = await db.getAllAsync<MigrationMarker>('SELECT * FROM document_file_migrations;');
  for (const marker of markers) {
    // The record already points at the verified encrypted file; this finishes
    // cleanup if the previous process stopped after the database transaction.
    const current = await db.getFirstAsync<{ file_uri: string; encryption_version: number }>('SELECT file_uri,encryption_version FROM documents WHERE id = ?;', marker.document_id);
    if (!current || current.file_uri !== marker.encrypted_file_uri || current.encryption_version !== 1) {
      throw new Error('An interrupted file migration needs recovery; its plaintext source was retained.');
    }
    await decryptEncryptedFile(marker.encrypted_file_uri, marker.document_id);
    await deleteUri(marker.original_file_uri);
    await db.runAsync('DELETE FROM document_file_migrations WHERE document_id = ?;', marker.document_id);
  }

  const candidates = await db.getAllAsync<LegacyDocumentRow>('SELECT id,file_uri,encryption_version FROM documents WHERE encryption_version = 0;');
  for (const row of candidates) {
    if (row.file_uri.endsWith('.dvlt')) {
      // Recover a row already pointing to encrypted content, but missing its flag.
      await decryptEncryptedFile(row.file_uri, row.id);
      await db.runAsync('UPDATE documents SET encryption_version = 1 WHERE id = ?;', row.id);
      continue;
    }
    const result = await encryptFileToPrivateStorage(row.file_uri, row.id);
    await db.withTransactionAsync(async () => {
      await db.runAsync('INSERT OR REPLACE INTO document_file_migrations(document_id,original_file_uri,encrypted_file_uri) VALUES(?,?,?);', row.id, row.file_uri, result.uri);
      await db.runAsync('UPDATE documents SET file_uri = ?, size_bytes = ?, encryption_version = 1, updated_at = updated_at WHERE id = ?;', result.uri, result.plaintextSizeBytes, row.id);
    });
    await deleteUri(row.file_uri);
    await db.runAsync('DELETE FROM document_file_migrations WHERE document_id = ?;', row.id);
  }

  const remaining = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM documents WHERE encryption_version = 0;');
  const unfinished = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM document_file_migrations;');
  if ((remaining?.count ?? 0) !== 0 || (unfinished?.count ?? 0) !== 0) throw new Error('Document encryption migration is incomplete; plaintext originals have been retained where possible.');

  // The encrypted destination has been exported, opened with its key, checked
  // for a SQLCipher runtime and verified against the source row count. Remove
  // the plaintext database only after every document file migration succeeds.
  for (const name of [LEGACY_DATABASE_NAME, `${LEGACY_DATABASE_NAME}-wal`, `${LEGACY_DATABASE_NAME}-shm`]) {
    const file = databaseFile(name);
    if (file.exists) file.delete();
  }
  await SecureStore.deleteItemAsync(DB_MIGRATION_STATE);
}
