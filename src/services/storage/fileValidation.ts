import { Platform } from 'react-native';

const SUPPORTED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const SUPPORTED_PDF_MIME_TYPES = ['application/pdf'];
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
}

export interface ParsedFileType {
  fileType: 'pdf' | 'image' | 'scan';
  extension: string;
}

export function validateFileSize(sizeBytes: number): FileValidationResult {
  if (sizeBytes <= 0) {
    return { isValid: false, error: 'The selected file appears to be empty.' };
  }
  if (sizeBytes > MAX_FILE_SIZE_BYTES) {
    const sizeMB = (sizeBytes / (1024 * 1024)).toFixed(1);
    return {
      isValid: false,
      error: `File size ${sizeMB} MB exceeds the 25 MB limit per document.`,
    };
  }
  return { isValid: true };
}

export function validateFileMimeType(mimeType: string | null | undefined): FileValidationResult {
  if (!mimeType) {
    return { isValid: false, error: 'Could not detect the file type. Please select a PDF or image file.' };
  }
  const normalizedMime = mimeType.toLowerCase().trim();
  const isSupported =
    SUPPORTED_PDF_MIME_TYPES.includes(normalizedMime) ||
    SUPPORTED_IMAGE_MIME_TYPES.includes(normalizedMime);

  if (!isSupported) {
    return {
      isValid: false,
      error: `Unsupported file type: ${mimeType}. Supported types are: PDF, JPEG, PNG, WebP.`,
    };
  }
  return { isValid: true };
}

export function validateSelectedFile(file: {
  mimeType?: string | null;
  name?: string | null;
  size?: number | null;
}): FileValidationResult {
  const mime = file.mimeType?.toLowerCase() ?? '';
  const name = file.name?.toLowerCase() ?? '';
  const extensionSupported = name.endsWith('.pdf') || /\.(jpe?g|png|webp)$/.test(name);
  const typeValid = mime
    ? validateFileMimeType(mime).isValid || extensionSupported
      ? { isValid: true }
      : validateFileMimeType(mime)
    : extensionSupported
      ? { isValid: true }
      : { isValid: false, error: 'Unsupported file type. Select a PDF, JPEG, PNG, or WebP image.' };
  if (!typeValid.isValid) return typeValid;
  return validateFileSize(file.size ?? 0);
}

export function detectFileType(mimeType: string | null | undefined, uri: string): ParsedFileType {
  const mime = mimeType?.toLowerCase() ?? '';

  if (SUPPORTED_PDF_MIME_TYPES.some((m) => mime.includes(m))) {
    return { fileType: 'pdf', extension: '.pdf' };
  }

  if (SUPPORTED_IMAGE_MIME_TYPES.some((m) => mime.includes(m))) {
    const ext = uri.split('.').pop()?.toLowerCase();
    return { fileType: 'image', extension: ext ? `.${ext}` : '.jpg' };
  }

  // Fallback: guess from URI extension
  const uriLower = uri.toLowerCase();
  if (uriLower.endsWith('.pdf')) return { fileType: 'pdf', extension: '.pdf' };
  if (uriLower.endsWith('.jpg') || uriLower.endsWith('.jpeg')) {
    return { fileType: 'image', extension: '.jpg' };
  }
  if (uriLower.endsWith('.png')) return { fileType: 'image', extension: '.png' };

  return { fileType: 'image', extension: '.jpg' };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function validateDateRange(
  issueDate: string | null,
  expiryDate: string | null
): FileValidationResult {
  if (!issueDate || !expiryDate) return { isValid: true };

  // These values are calendar dates (YYYY-MM-DD), not instants in time.
  // Parse them as local dates so validation never crosses a UTC boundary.
  const parseLocalDate = (value: string): Date => {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
  };
  const issue = parseLocalDate(issueDate);
  const expiry = parseLocalDate(expiryDate);

  if (isNaN(issue.getTime()) || isNaN(expiry.getTime())) {
    return { isValid: false, error: 'Invalid date format detected.' };
  }
  if (expiry < issue) {
    return {
      isValid: false,
      error: 'Expiry date cannot be earlier than the issue date.',
    };
  }
  return { isValid: true };
}

export const SUPPORTED_DOCUMENT_TYPES = Platform.OS === 'web'
  ? ['application/pdf', 'image/*']
  : ['application/pdf'];

export const SUPPORTED_IMAGE_TYPES: string[] = SUPPORTED_IMAGE_MIME_TYPES;
