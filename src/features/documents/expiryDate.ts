const DAY_MS = 24 * 60 * 60 * 1000;

/** Strictly parse a local calendar date without interpreting it as a UTC instant. */
export function parseDateOnly(value: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
  return { year, month, day };
}

function ordinal(year: number, month: number, day: number): number {
  return Math.floor(Date.UTC(year, month - 1, day) / DAY_MS);
}

export function compareDateOnly(left: string, right: string): number | null {
  const a = parseDateOnly(left);
  const b = parseDateOnly(right);
  if (!a || !b) return null;
  return ordinal(a.year, a.month, a.day) - ordinal(b.year, b.month, b.day);
}

/** Positive means a future expiry, zero means today, and negative means expired. */
export function getDaysUntilExpiry(expiryDate: string, today = new Date()): number | null {
  const expiry = parseDateOnly(expiryDate);
  if (!expiry) return null;
  const todayOrdinal = ordinal(today.getFullYear(), today.getMonth() + 1, today.getDate());
  return ordinal(expiry.year, expiry.month, expiry.day) - todayOrdinal;
}

export type ExpiryGroup = 'soon' | 'expired' | 'later';

export function getExpiryGroup(expiryDate: string | undefined, today = new Date()): ExpiryGroup | null {
  if (!expiryDate) return null;
  const days = getDaysUntilExpiry(expiryDate, today);
  if (days === null) return null;
  if (days < 0) return 'expired';
  return days <= 30 ? 'soon' : 'later';
}

export function formatDateOnly(value: string, locale?: string): string {
  const date = parseDateOnly(value);
  if (!date) return value;
  // Construct a local date at noon to avoid DST transitions around midnight.
  return new Date(date.year, date.month - 1, date.day, 12).toLocaleDateString(locale, {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

export function getExpiryLabel(daysUntilExpiry: number): string {
  if (daysUntilExpiry === 0) return 'Expires today';
  if (daysUntilExpiry < 0) {
    const days = Math.abs(daysUntilExpiry);
    return `Expired ${days} day${days === 1 ? '' : 's'} ago`;
  }
  return `Expires in ${daysUntilExpiry} day${daysUntilExpiry === 1 ? '' : 's'}`;
}
