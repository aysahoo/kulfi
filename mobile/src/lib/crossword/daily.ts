import type { Board, Game } from './engine';

const day = 86_400_000;
// Dates arrive as local YYYY-MM-DD keys. UTC arithmetic avoids daylight saving gaps.
export function dailyIndex(date: string, count: number) {
  const offset = (Date.parse(date) - Date.UTC(2027, 0, 1)) / day;
  return ((offset % count) + count) % count;
}

export type RecordBook = { lastWin: string; streak: number; best?: number; recent?: string[] };
export type Save = RecordBook & { date: string; game: Game; seconds: number };

export function activeStreak(record: RecordBook, date: string) {
  const elapsed = Date.parse(date) - Date.parse(record.lastWin);
  return elapsed === 0 || elapsed === day ? record.streak : 0;
}

const natural = (value: number) => Number.isSafeInteger(value) && value >= 0;

function bestStreak(record: RecordBook) {
  const best = record.best ?? 0;
  return natural(best) ? Math.max(record.streak, best) : record.streak;
}

function completed(record: RecordBook, date: string) {
  // Older saves only know the consecutive run ending on lastWin.
  const distance = (Date.parse(record.lastWin) - Date.parse(date)) / day;
  return (distance >= 0 && distance < record.streak) ||
    (Array.isArray(record.recent) && record.recent.includes(date));
}

function weekDates(date: string) {
  const monday = Date.parse(date) - ((new Date(date).getUTCDay() + 6) % 7) * day;
  return Array.from({ length: 7 }, (_, i) => new Date(monday + i * day).toISOString().slice(0, 10));
}

export function streakSummary(record: RecordBook, date: string) {
  return {
    days: activeStreak(record, date),
    best: bestStreak(record),
    done: completed(record, date),
    week: weekDates(date).map(key => ({
      date: key, today: key === date, upcoming: key > date, done: key <= date && completed(record, key),
    })),
  };
}

export type StreakSummary = ReturnType<typeof streakSummary>;

export function recordWin(record: RecordBook, date: string): RecordBook {
  if (record.lastWin === date) return record;
  const streak = Date.parse(date) - Date.parse(record.lastWin) === day ? record.streak + 1 : 1;
  return {
    lastWin: date,
    streak,
    best: Math.max(bestStreak(record), streak),
    recent: weekDates(date).filter(key => key === date || (key < date && completed(record, key))),
  };
}

export function restore(board: Board, date: string, initial: Game, saved?: Save): Save {
  const result: Save = { date, game: initial, seconds: 0, lastWin: '', streak: 0 };
  if (!saved) return result;
  if (typeof saved.lastWin === 'string' && Number.isFinite(Date.parse(saved.lastWin)) && natural(saved.streak)) {
    result.lastWin = saved.lastWin;
    result.streak = saved.streak;
    if (saved.best !== undefined && natural(saved.best)) result.best = bestStreak(saved);
    if (Array.isArray(saved.recent)) {
      result.recent = weekDates(date).filter(key => key <= saved.lastWin && saved.recent?.includes(key));
    }
  }
  const g = saved.game;
  if (saved.date !== date || !natural(saved.seconds) || !g || !natural(g.word) ||
    !board.words[g.word]?.cells.includes(g.cell) || ![1, 2].includes(g.partner) ||
    !natural(g.hints) || typeof g.checked !== 'boolean' || !Array.isArray(g.letters) ||
    g.letters.length !== board.solution.length ||
    !g.letters.every((v, i) => typeof v === 'string' && (v === '' || (board.solution[i] !== '.' && /^[A-Z]$/.test(v)))) ||
    !Array.isArray(g.revealed) || !g.revealed.every(i => natural(i) && i < g.letters.length && g.letters[i] === board.solution[i])) {
    return result;
  }
  return { ...result, game: g, seconds: saved.seconds };
}

export function formatTime(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
}
