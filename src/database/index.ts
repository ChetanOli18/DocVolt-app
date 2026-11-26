import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { openDatabaseAsync, type SQLiteDatabase, defaultDatabaseDirectory } from 'expo-sqlite';
import * as SecureStore from 'expo-secure-store';
import { createMasterKey, readMasterKeyHex, getActiveMasterKeyHex, getDatabaseEncryptionKeyHex, setActiveMasterKey } from '../services/encryption/keyManagement';
import { migrateToV1 } from './migrations/001_initial';
import { migrateToV2 } from './migrations/002_file_encryption';
import { SCHEMA_VERSION } from './schema';

export const DATABASE_NAME = 'docvault_secure.db';
export const LEGACY_DATABASE_NAME = 'docvault.db';
const DB_MIGRATION_STATE = 'docvault.database-migration.v1';
let databasePromise: Promise<SQLiteDatabase> | null = null;

function databaseFile(name: string): File {
  const directoryUri = defaultDatabaseDirectory.startsWith('file://')
    ? defaultDatabaseDirectory
    : `file://${defaultDatabaseDirectory}`;
  return new File(new Directory(directoryUri), name);
}

async function hasEncryptedAssets(): Promise<boolean> {
  if (databaseFile(DATABASE_NAME).exists) return true;
  const directory = new Directory(Paths.document, 'docvault_documents');
  if (!directory.exists) return false;
  return directory.list().some((entry) => entry instanceof File && entry.name.endsWith('.dvlt'));
}

async function getOrCreateActiveMasterKey(): Promise<string> {
  const active = getActiveMasterKeyHex();
  if (active) {
    return active;
  }
  const saved = await readMasterKeyHex();
  if (saved) {
    await setActiveMasterKey(saved);
    return saved;
  }
  if (await hasEncryptedAssets()) {
    throw new Error('DocVault encryption key is missing while encrypted data exists. Do not reset the key; restore the device key backup or contact support.');
  }
  const created = await createMasterKey();
  await setActiveMasterKey(created);
  return created;
}

async function assertSqlCipher(db: SQLiteDatabase): Promise<void> {
  const result = await db.getFirstAsync<{ cipher_version: string }>('PRAGMA cipher_version;');
  if (!result?.cipher_version) {
    throw new Error('SQLCipher is unavailable in this native build. Rebuild the custom app with expo-sqlite useSQLCipher enabled.');
  }
}

async function verifyEncryptedDatabaseFile(name: string): Promise<void> {
  const file = databaseFile(name);
  if (!file.exists || (file.size ?? 0) < 16) throw new Error('Encrypted database file verification failed.');
  const handle = file.open();
  try {
    const header = await handle.readBytes(15);
    const plaintextHeader = String.fromCharCode(...header);
    if (plaintextHeader === 'SQLite format 3') throw new Error('Database file is plaintext; refusing to continue.');
  } finally { handle.close(); }
}

async function exportLegacyDatabase(dbKeyHex: string): Promise<void> {
  const legacy = await openDatabaseAsync(LEGACY_DATABASE_NAME, { useNewConnection: true });
  try {
    await assertSqlCipher(legacy);
    const sourceVersion = (await legacy.getFirstAsync<{ user_version: number }>('PRAGMA user_version;'))?.user_version ?? 0;
    const sourceTable = await legacy.getFirstAsync<{ name: string }>("SELECT name FROM sqlite_master WHERE type='table' AND name='documents';");
    const sourceCount = sourceTable ? (await legacy.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM documents;'))?.count ?? 0 : 0;
    const target = databaseFile(DATABASE_NAME).uri.replace(/'/g, "''");
    await SecureStore.setItemAsync(DB_MIGRATION_STATE, 'exporting');
    await legacy.execAsync(`ATTACH DATABASE '${target}' AS encrypted KEY "x'${dbKeyHex}'";`);
    await legacy.execAsync("SELECT sqlcipher_export('encrypted');");
    await legacy.execAsync(`PRAGMA encrypted.user_version = ${Math.max(0, Math.min(sourceVersion, SCHEMA_VERSION))};`);
    await legacy.execAsync('DETACH DATABASE encrypted;');
    // Verify the destination independently before treating the copy as durable.
    const verify = await openEncryptedConnection(DATABASE_NAME, dbKeyHex);
    try {
      const targetTable = await verify.getFirstAsync<{ name: string }>("SELECT name FROM sqlite_master WHERE type='table' AND name='documents';");
      const targetCount = targetTable ? (await verify.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM documents;'))?.count ?? 0 : 0;
      if (sourceCount !== targetCount) throw new Error('Database encryption migration did not preserve all document records.');
      await SecureStore.setItemAsync(DB_MIGRATION_STATE, 'exported');
    } finally { await verify.closeAsync(); }
  } catch (error) {
    // The source file remains untouched; the exporting marker lets the next
    // launch discard only an incomplete destination and retry safely.
    throw error;
  } finally { await legacy.closeAsync(); }
}

async function openEncryptedConnection(name: string, keyHex: string): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync(name, { useNewConnection: true });
  try {
    await assertSqlCipher(db);
    await db.execAsync(`PRAGMA key = "x'${keyHex}'"; PRAGMA cipher_memory_security = ON;`);
    await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM sqlite_master;');
    return db;
  } catch (error) {
    await db.closeAsync();
    throw error;
  }
}

async function removeIncompleteDatabase(): Promise<void> {
  for (const name of [DATABASE_NAME, `${DATABASE_NAME}-wal`, `${DATABASE_NAME}-shm`]) {
    const file = databaseFile(name);
    if (file.exists) file.delete();
  }
}

async function migrateSchema(db: SQLiteDatabase): Promise<void> {
  let current = (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version;'))?.user_version ?? 0;
  if (current > SCHEMA_VERSION) throw new Error('The DocVault database was created by a newer app version.');
  if (current < 1) { await migrateToV1(db); current = 1; }
  if (current < 2) await migrateToV2(db);
}

async function openAndMigrate(): Promise<SQLiteDatabase> {
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') throw new Error('Encrypted DocVault storage requires an Android or iOS custom development build.');
  await getOrCreateActiveMasterKey();
  const dbKeyHex = await getDatabaseEncryptionKeyHex();
  const encryptedExists = databaseFile(DATABASE_NAME).exists;
  const legacyExists = databaseFile(LEGACY_DATABASE_NAME).exists;
  let migrationState = await SecureStore.getItemAsync(DB_MIGRATION_STATE);

  if (encryptedExists && migrationState === 'exporting' && legacyExists) {
    // A prior process stopped mid-export. The plaintext source is still intact.
    await removeIncompleteDatabase();
  }

  if (!databaseFile(DATABASE_NAME).exists && legacyExists) {
    await exportLegacyDatabase(dbKeyHex);
    migrationState = 'exported';
  }

  const db = await openEncryptedConnection(DATABASE_NAME, dbKeyHex);
  try {
    await db.execAsync('PRAGMA foreign_keys = ON;');
    await migrateSchema(db);
    await verifyEncryptedDatabaseFile(DATABASE_NAME);
    if (!legacyExists) await SecureStore.deleteItemAsync(DB_MIGRATION_STATE);
    return db;
  } catch (error) {
    await db.closeAsync();
    throw error;
  }
}

export function initializeDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openAndMigrate().catch((error) => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}

export async function closeDatabase(): Promise<void> {
  if (!databasePromise) return;
  const db = await databasePromise.catch(() => null);
  databasePromise = null;
  if (db) await db.closeAsync();
}

export { databaseFile };
export * from './schema';
