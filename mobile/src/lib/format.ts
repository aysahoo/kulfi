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

const pad = (n: number) => String(n).padStart(2, '0');

export function localDateISO(date: Date) {
  return `${String(date.getFullYear()).padStart(4, '0')}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
