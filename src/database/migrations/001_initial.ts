import type { SQLiteDatabase } from 'expo-sqlite';
import { CREATE_DOCUMENTS_TABLE } from '../schema';

export async function migrateToV1(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.execAsync(CREATE_DOCUMENTS_TABLE);
    await db.execAsync('PRAGMA user_version = 1;');
  });
}
