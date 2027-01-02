export type Couple = { first: string; second: string; anniversary: string };

export function daysTogether(start: string, today: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || start > today) return null;
  const time = Date.parse(start);
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== start) return null;
  return (Date.parse(today) - time) / 86400000;
}

export function playerNames({ first, second }: Pick<Couple, 'first' | 'second'>) {
  return { 1: first.trim() || 'Player 1', 2: second.trim() || 'Player 2' };
}
