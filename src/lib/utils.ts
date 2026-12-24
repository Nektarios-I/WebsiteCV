import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merges Tailwind classes; later classes win over conflicting earlier ones. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * "2026-06" becomes "Jun 2026"; anything else ("Present", "Summer 2024",
 * "2026") is returned unchanged. Works on the text itself rather than `Date`,
 * which would shift the month in time zones west of UTC.
 */
export function formatDate(date: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(date);
  if (!match) return date;
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${month} ${match[1]}` : date;
}

/** Formats a start/end pair; either side may be missing. */
export function formatRange(start?: string, end?: string): string {
  return [start, end]
    .filter((d): d is string => Boolean(d))
    .map(formatDate)
    .join(' – ');
}
