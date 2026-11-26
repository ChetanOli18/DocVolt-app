export interface EncryptedFileResult {
  uri: string;
  plaintextSizeBytes: number;
}

export type AutoLockDuration = 'immediate' | '30s' | '1m' | '5m';
