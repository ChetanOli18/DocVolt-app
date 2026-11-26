import { DocumentCategoryId } from '../constants';

export type DocumentType = 'pdf' | 'image' | 'scan';

export interface DocumentItem {
  id: string;
  title: string;
  category: DocumentCategoryId;
  fileType: DocumentType;
  filePath: string;
  fileSize: number;
  thumbnailPath?: string;
  isEncrypted: boolean;
  notes?: string;
  tags?: string[];
  createdAt: number;
  updatedAt: number;
  expiryDate?: number;
}

export interface ReminderItem {
  id: string;
  documentId: string;
  documentTitle: string;
  dueDate: number;
  reminderType: 'expiry' | 'renewal' | 'custom';
  notificationId?: string;
  isCompleted: boolean;
  createdAt: number;
}

export interface UserPreferences {
  isBiometricEnabled: boolean;
  isPinEnabled: boolean;
  themeMode: 'light' | 'dark' | 'system';
  autoLockDelayMinutes: number;
  isCloudBackupEnabled: boolean;
}
