export const APP_NAME = 'DocVault';
export const APP_TAGLINE = 'Your Documents. One Secure Place.';
export const APP_VERSION = '1.0.0';
export const APP_SCHEME = 'docvault';

export const DOCUMENT_CATEGORIES = [
  { id: 'identity', label: 'Identity & Cards', icon: 'IdCard' },
  { id: 'financial', label: 'Financial & Tax', icon: 'Receipt' },
  { id: 'legal', label: 'Legal & Contracts', icon: 'Scale' },
  { id: 'medical', label: 'Medical & Health', icon: 'HeartPulse' },
  { id: 'education', label: 'Education & Certificates', icon: 'GraduationCap' },
  { id: 'property', label: 'Property & Vehicle', icon: 'Home' },
  { id: 'personal', label: 'Personal & Notes', icon: 'FileText' },
  { id: 'other', label: 'Other Documents', icon: 'Folder' },
] as const;

export type DocumentCategoryId = typeof DOCUMENT_CATEGORIES[number]['id'];
