export const SCHEMA_VERSION = 2;

export const CREATE_DOCUMENTS_TABLE = `
  CREATE TABLE documents (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL CHECK(length(trim(title)) > 0),
    category_id TEXT NOT NULL,
    original_file_name TEXT NOT NULL,
    file_uri TEXT NOT NULL UNIQUE,
    mime_type TEXT NOT NULL,
    file_type TEXT NOT NULL CHECK(file_type IN ('pdf', 'image', 'scan', 'doc')),
    size_bytes INTEGER NOT NULL CHECK(size_bytes >= 0),
    issue_date TEXT,
    expiry_date TEXT,
    notes TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE INDEX idx_documents_category ON documents(category_id);
  CREATE INDEX idx_documents_created_at ON documents(created_at DESC);
  CREATE INDEX idx_documents_title ON documents(title COLLATE NOCASE);
`;
