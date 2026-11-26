export interface DashboardStorageOverview {
  totalDocuments: number;
  storageUsedMB: number;
  storageQuotaMB: number;
  securityLabel: string;
  isMockData: boolean;
}

export interface DashboardCategory {
  id: string;
  name: string;
  count: number;
  iconName: 'identity' | 'education' | 'finance' | 'insurance' | 'personal' | 'others';
  color: string;
  bgColor: string;
}

export interface DashboardRecentDocument {
  id: string;
  title: string;
  category: string;
  fileType: 'pdf' | 'image' | 'scan';
  fileSize: string;
  dateAdded: string;
  isEncrypted: boolean;
}

export interface DashboardExpiringDocument {
  id: string;
  documentId: string;
  documentName: string;
  category: string;
  expiryDate: string;
  daysRemaining: number;
  status: 'warning' | 'expired';
}

export const SAMPLE_STORAGE_OVERVIEW: DashboardStorageOverview = {
  totalDocuments: 24,
  storageUsedMB: 12.5,
  storageQuotaMB: 100,
  securityLabel: 'Encrypted local files and database',
  isMockData: true,
};

export const SAMPLE_CATEGORIES: DashboardCategory[] = [
  {
    id: 'identity',
    name: 'Identity',
    count: 8,
    iconName: 'identity',
    color: '#3B82F6',
    bgColor: '#EFF6FF',
  },
  {
    id: 'education',
    name: 'Education',
    count: 4,
    iconName: 'education',
    color: '#8B5CF6',
    bgColor: '#F5F3FF',
  },
  {
    id: 'finance',
    name: 'Finance',
    count: 5,
    iconName: 'finance',
    color: '#10B981',
    bgColor: '#ECFDF5',
  },
  {
    id: 'insurance',
    name: 'Insurance',
    count: 3,
    iconName: 'insurance',
    color: '#F59E0B',
    bgColor: '#FFFBEB',
  },
  {
    id: 'personal',
    name: 'Personal',
    count: 3,
    iconName: 'personal',
    color: '#EC4899',
    bgColor: '#FDF2F8',
  },
  {
    id: 'others',
    name: 'Others',
    count: 1,
    iconName: 'others',
    color: '#64748B',
    bgColor: '#F8FAFC',
  },
];

export const SAMPLE_RECENT_DOCUMENTS: DashboardRecentDocument[] = [
  {
    id: 'doc-1',
    title: 'Citizenship Certificate',
    category: 'Identity',
    fileType: 'pdf',
    fileSize: '1.2 MB',
    dateAdded: 'Oct 12, 2026',
    isEncrypted: false,
  },
  {
    id: 'doc-2',
    title: 'International Passport',
    category: 'Identity',
    fileType: 'image',
    fileSize: '3.4 MB',
    dateAdded: 'Sep 28, 2026',
    isEncrypted: false,
  },
  {
    id: 'doc-3',
    title: 'Academic Degree Certificate',
    category: 'Education',
    fileType: 'pdf',
    fileSize: '850 KB',
    dateAdded: 'Aug 15, 2026',
    isEncrypted: false,
  },
  {
    id: 'doc-4',
    title: 'Driving License',
    category: 'Identity',
    fileType: 'scan',
    fileSize: '2.1 MB',
    dateAdded: 'Jul 04, 2026',
    isEncrypted: false,
  },
  {
    id: 'doc-5',
    title: 'Health Insurance Policy',
    category: 'Insurance',
    fileType: 'pdf',
    fileSize: '1.8 MB',
    dateAdded: 'Jun 20, 2026',
    isEncrypted: false,
  },
];

export const SAMPLE_EXPIRING_DOCUMENTS: DashboardExpiringDocument[] = [
  {
    id: 'exp-1',
    documentId: 'doc-4',
    documentName: 'Driving License',
    category: 'Identity',
    expiryDate: 'Nov 28, 2026',
    daysRemaining: 14,
    status: 'warning',
  },
  {
    id: 'exp-2',
    documentId: 'doc-5',
    documentName: 'Vehicle Insurance Policy',
    category: 'Insurance',
    expiryDate: 'Dec 10, 2026',
    daysRemaining: 26,
    status: 'warning',
  },
  {
    id: 'exp-3',
    documentId: 'doc-6',
    documentName: 'Medical Fitness Certificate',
    category: 'Personal',
    expiryDate: 'Nov 10, 2026',
    daysRemaining: -4,
    status: 'expired',
  },
];
