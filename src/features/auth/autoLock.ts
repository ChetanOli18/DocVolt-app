import type { AutoLockDuration } from '../../services/encryption/encryption.types';

const LOCK_DELAY: Record<AutoLockDuration, number> = {
  immediate: 0,
  '30s': 30_000,
  '1m': 60_000,
  '5m': 300_000,
};

export function getAutoLockDelay(duration: AutoLockDuration): number {
  return LOCK_DELAY[duration];
}

export function shouldAutoLock(duration: AutoLockDuration, backgroundedAt: number, now: number): boolean {
  return now - backgroundedAt >= getAutoLockDelay(duration);
}
