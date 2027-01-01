/** Formats a `YYYY-MM-DD` date string without timezone drift. */
export function formatEntryDate(date: string, style: 'long' | 'short' = 'long') {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: style === 'long' ? 'long' : undefined,
    year: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    day: 'numeric',
  });
}

export function todayISO() {
  return localDateISO(new Date());
}

export function isISODate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
}

export function getInitials(name?: string) {
  return (name?.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join('') || '?').toUpperCase();
}

const pad = (n: number) => String(n).padStart(2, '0');

export function localDateISO(date: Date) {
  return `${String(date.getFullYear()).padStart(4, '0')}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Shifts a `YYYY-MM` key by `delta` months. */
export function addMonths(key: string, delta: number) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

export function formatMonth(key: string) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

/** Full weeks (Sunday first) covering the month. */
export function monthGrid(key: string) {
  const [y, m] = key.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const days = new Date(y, m, 0).getDate();
  const weeks = Math.ceil((first.getDay() + days) / 7);
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const d = new Date(y, m - 1, 1 - first.getDay() + i);
    return {
      date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
      day: d.getDate(),
      inMonth: d.getMonth() === m - 1,
    };
  });
}

/** Localized narrow weekday labels, Sunday first. */
export const WEEKDAYS = Array.from({ length: 7 }, (_, i) =>
  new Date(2023, 0, 1 + i).toLocaleDateString(undefined, { weekday: 'narrow' }),
);
