import { File } from 'expo-file-system';
import { initializeDatabase } from '../../database';
import { deleteStoredFile, inspectPrivateStorage } from '../../services/storage';
import { decryptEncryptedFile } from '../../services/encryption/fileEncryption';
import type { Document, DocumentFileType } from './document.types';
import { assessDocumentFileEncryption, type DocumentFileEvidence, type VerificationStatus } from './storageIntegrity';

type DocumentRow = {
  id: string; title: string; category_id: Document['category']; original_file_name: string;
  file_uri: string; mime_type: string; file_type: DocumentFileType; size_bytes: number;
  encryption_version: number;
  issue_date: string | null; expiry_date: string | null; notes: string | null;
  created_at: number; updated_at: number;
};

const listeners = new Set<() => void>();
let snapshot: Document[] = [];
const formatSize = (bytes: number) => bytes < 1024 * 1024
  ? `${Math.max(1, Math.round(bytes / 1024))} KB`
  : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
const mapRow = (row: DocumentRow): Document => ({
  id: row.id, title: row.title, category: row.category_id, fileName: row.original_file_name,
  fileType: row.file_type, fileSize: formatSize(row.size_bytes), fileSizeBytes: row.size_bytes,
  createdAt: row.created_at, formattedDate: new Date(row.created_at).toLocaleDateString(undefined, { month: 'short', day: '2-digit', year: 'numeric' }),
  isEncrypted: row.encryption_version === 1, notes: row.notes ?? undefined, fileUri: row.file_uri, mimeType: row.mime_type,
  issueDate: row.issue_date ?? undefined, expiryDate: row.expiry_date ?? undefined,
});
function publish(rows: Document[]) { snapshot = rows; listeners.forEach((listener) => listener()); }

export interface StorageIntegrityReport {
  documentCount: number;
  missingFileCount: number;
  plaintextRecordCount: number;
  authenticatedFileCount: number;
  fileEncryptionStatus: VerificationStatus;
  orphanedEncryptedFileCount: number;
  stagingFileCount: number;
  plaintextDocumentFileCount: number;
}

async function refresh(): Promise<Document[]> {
  const db = await initializeDatabase();
  const rows = await db.getAllAsync<DocumentRow>('SELECT * FROM documents ORDER BY created_at DESC;');
  publish(rows.map(mapRow));
  return snapshot;
}

export const documentRepository = {
  getAll: (): Document[] => snapshot,
  clearMemory(): void { publish([]); },
  subscribe(listener: () => void) { listeners.add(listener); return () => listeners.delete(listener); },
  async loadAll(): Promise<Document[]> { return refresh(); },
  async verifyStorageIntegrity(): Promise<StorageIntegrityReport> {
    const db = await initializeDatabase();
    const rows = await db.getAllAsync<Pick<DocumentRow, 'id' | 'file_uri' | 'encryption_version'>>(
      'SELECT id,file_uri,encryption_version FROM documents ORDER BY created_at DESC;',
    );
    const referencedUris = new Set(rows.map((row) => row.file_uri));
    const inventory = await inspectPrivateStorage(referencedUris);
    const evidence: DocumentFileEvidence[] = [];
    let authenticatedFileCount = 0;

    for (const row of rows) {
      const encrypted = row.encryption_version === 1 && row.file_uri.toLowerCase().endsWith('.dvlt');
      let exists = false;
      try {
        exists = new File(row.file_uri).exists;
      } catch {
        exists = false;
      }

      let authenticated = false;
      if (encrypted && exists) {
        try {
          const plaintext = await decryptEncryptedFile(row.file_uri, row.id);
          plaintext.fill(0);
          authenticated = true;
          authenticatedFileCount += 1;
        } catch {
          authenticated = false;
        }
      }
      evidence.push({ encrypted, exists, authenticated });
    }

    return {
      documentCount: rows.length,
      missingFileCount: evidence.filter((file) => !file.exists).length,
      plaintextRecordCount: evidence.filter((file) => !file.encrypted).length,
      authenticatedFileCount,
      fileEncryptionStatus: assessDocumentFileEncryption(evidence),
      orphanedEncryptedFileCount: inventory.orphanedEncryptedFileCount,
      stagingFileCount: inventory.stagingFileCount,
      plaintextDocumentFileCount: inventory.plaintextDocumentFileCount,
    };
  },
  async getById(id: string): Promise<Document | null> {
    const db = await initializeDatabase(); const row = await db.getFirstAsync<DocumentRow>('SELECT * FROM documents WHERE id = ?;', id);
    return row ? mapRow(row) : null;
  },
  async add(document: Document): Promise<Document> {
    if (!document.fileUri || !document.mimeType) throw new Error('A verified private file URI and MIME type are required.');
    if (!document.fileUri.endsWith('.dvlt')) throw new Error('Only authenticated encrypted document files can be saved.');
    const db = await initializeDatabase();
    await db.runAsync(`INSERT INTO documents (id,title,category_id,original_file_name,file_uri,mime_type,file_type,size_bytes,issue_date,expiry_date,notes,created_at,updated_at,encryption_version)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1);`, document.id, document.title, document.category, document.fileName, document.fileUri, document.mimeType,
      document.fileType, document.fileSizeBytes, document.issueDate ?? null, document.expiryDate ?? null, document.notes ?? null, document.createdAt, document.createdAt);
    const saved = await this.getById(document.id); if (!saved) throw new Error('The document was written but could not be loaded.');
    publish([saved, ...snapshot.filter((item) => item.id !== saved.id)]); return saved;
  },
  async update(id: string, update: Partial<Pick<Document, 'title' | 'category' | 'notes' | 'issueDate' | 'expiryDate'>>): Promise<Document | null> {
    const current = await this.getById(id); if (!current) return null;
    const next = { ...current, ...update };
    const db = await initializeDatabase();
    const result = await db.runAsync('UPDATE documents SET title=?, category_id=?, notes=?, issue_date=?, expiry_date=?, updated_at=? WHERE id=?;',
      next.title, next.category, next.notes ?? null, next.issueDate ?? null, next.expiryDate ?? null, Date.now(), id);
    if (result.changes === 0) return null;
    const saved = await this.getById(id);
    if (saved) publish(snapshot.map((item) => item.id === id ? saved : item));
    return saved;
  },
  async rename(id: string, title: string) { return this.update(id, { title }); },
  async changeCategory(id: string, category: Document['category']) { return this.update(id, { category }); },
  async remove(id: string): Promise<void> {
    const db = await initializeDatabase();
    const doc = await this.getById(id); if (!doc) return;
    // Delete the row first. A failed SQL operation leaves the associated file untouched.
    const result = await db.runAsync('DELETE FROM documents WHERE id = ?;', id);
    if (result.changes === 0) return;
    publish(snapshot.filter((item) => item.id !== id));
    const removed = await deleteStoredFile(doc.fileUri!);
    if (!removed) throw new Error('The document record was deleted, but its private file could not be removed.');
  },
  async search(query: string): Promise<Document[]> {
    const db = await initializeDatabase(); const pattern = `%${query.trim()}%`;
    return (await db.getAllAsync<DocumentRow>('SELECT * FROM documents WHERE title LIKE ? OR category_id LIKE ? OR original_file_name LIKE ? OR notes LIKE ? ORDER BY created_at DESC;', pattern, pattern, pattern, pattern)).map(mapRow);
  },
  async filterByCategory(category: Document['category'] | 'all'): Promise<Document[]> {
    const db = await initializeDatabase(); const rows = category === 'all'
      ? await db.getAllAsync<DocumentRow>('SELECT * FROM documents ORDER BY created_at DESC;')
      : await db.getAllAsync<DocumentRow>('SELECT * FROM documents WHERE category_id = ? ORDER BY created_at DESC;', category);
    return rows.map(mapRow);
  },
  async getSorted(sort: 'newest' | 'oldest' | 'name-asc' | 'name-desc'): Promise<Document[]> {
    const order = sort === 'oldest' ? 'created_at ASC' : sort === 'name-asc' ? 'title COLLATE NOCASE ASC' : sort === 'name-desc' ? 'title COLLATE NOCASE DESC' : 'created_at DESC';
    const db = await initializeDatabase(); return (await db.getAllAsync<DocumentRow>(`SELECT * FROM documents ORDER BY ${order};`)).map(mapRow);
  },
};
