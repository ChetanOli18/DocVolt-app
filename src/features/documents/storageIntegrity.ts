export type VerificationStatus = 'verified' | 'not-verified' | 'not-enabled' | 'failed';

export interface DocumentFileEvidence {
  encrypted: boolean;
  exists: boolean;
  authenticated: boolean;
}

export function assessDocumentFileEncryption(
  evidence: readonly DocumentFileEvidence[],
): VerificationStatus {
  if (evidence.length === 0) return 'not-verified';
  if (evidence.some((file) => !file.exists)) return 'failed';
  if (evidence.every((file) => !file.encrypted)) return 'not-enabled';
  if (evidence.some((file) => !file.encrypted || !file.authenticated)) return 'failed';
  return 'verified';
}
