import { Document } from './document.types';
import { validateDateRange } from '../../services/storage/fileValidation';

export interface DocumentFormValues {
  title: string;
  category: Document['category'] | '';
  issueDate: string | null;
  expiryDate: string | null;
  notes: string;
}

export function validateDocumentForm(values: DocumentFormValues, hasFile: boolean): string | null {
  if (!hasFile) return 'Select a PDF or image before saving.';
  if (!values.title.trim()) return 'Document title is required.';
  if (!values.category) return 'Select a category for this document.';
  return validateDateRange(values.issueDate, values.expiryDate).error ?? null;
}
