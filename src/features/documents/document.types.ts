export type DocumentCategoryType =
  | 'all'
  | 'Identity'
  | 'Education'
  | 'Finance'
  | 'Insurance'
  | 'Personal'
  | 'Others';

export type DocumentFileType = 'pdf' | 'image' | 'scan' | 'doc';

export type DocumentSortOption = 'newest' | 'oldest' | 'name-asc' | 'name-desc';

export type DocumentViewMode = 'grid' | 'list';

/** The single document model used by the SQLite repository and UI. */
export interface Document {
  id: string;
  title: string;
  category: 'Identity' | 'Education' | 'Finance' | 'Insurance' | 'Personal' | 'Others';
  fileName: string;
  fileType: DocumentFileType;
  fileSize: string;
  fileSizeBytes: number;
  createdAt: number;
  formattedDate: string;
  expiryDate?: string;
  isEncrypted: boolean;
  notes?: string;
  /** Permanent URI in the app-private documents directory. */
  fileUri?: string;
  mimeType?: string;
  issueDate?: string;
}

/** Backwards-compatible name used by the existing document components. */
export type DocumentItemModel = Document;

export interface SortOptionConfig {
  id: DocumentSortOption;
  label: string;
}

export const SORT_OPTIONS: SortOptionConfig[] = [
  { id: 'newest', label: 'Newest First' },
  { id: 'oldest', label: 'Oldest First' },
  { id: 'name-asc', label: 'Name A–Z' },
  { id: 'name-desc', label: 'Name Z–A' },
];

export const CATEGORY_FILTERS: { id: DocumentCategoryType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'Identity', label: 'Identity' },
  { id: 'Education', label: 'Education' },
  { id: 'Finance', label: 'Finance' },
  { id: 'Insurance', label: 'Insurance' },
  { id: 'Personal', label: 'Personal' },
  { id: 'Others', label: 'Others' },
];
