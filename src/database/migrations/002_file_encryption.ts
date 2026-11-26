import type { SQLiteDatabase } from 'expo-sqlite';

export async function migrateToV2(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      ALTER TABLE documents ADD COLUMN encryption_version INTEGER NOT NULL DEFAULT 0;
      CREATE TABLE document_file_migrations (
        document_id TEXT PRIMARY KEY NOT NULL,
        original_file_uri TEXT NOT NULL,
        encrypted_file_uri TEXT NOT NULL,
        FOREIGN KEY(document_id) REFERENCES documents(id) ON DELETE CASCADE
      );
      CREATE TABLE orphan_files (
        id TEXT PRIMARY KEY NOT NULL,
        original_file_name TEXT NOT NULL,
        file_uri TEXT NOT NULL UNIQUE,
        size_bytes INTEGER NOT NULL CHECK(size_bytes >= 0),
        created_at INTEGER NOT NULL
      );
      CREATE TABLE orphan_file_migrations (
        id TEXT PRIMARY KEY NOT NULL,
        original_file_uri TEXT NOT NULL UNIQUE,
        encrypted_file_uri TEXT NOT NULL
      );
      PRAGMA user_version = 2;
    `);
  });
}
