import type { Board, Game } from './engine';

const day = 86_400_000;
// Dates arrive as local YYYY-MM-DD keys. UTC arithmetic avoids daylight saving gaps.
export function dailyIndex(date: string, count: number) {
  const offset = (Date.parse(date) - Date.UTC(2027, 0, 1)) / day;
  return ((offset % count) + count) % count;
}

export type RecordBook = { lastWin: string; streak: number };
export type Save = RecordBook & { date: string; game: Game; seconds: number };

export function recordWin(record: RecordBook, date: string): RecordBook {
  if (record.lastWin === date) return record;
  return {
    lastWin: date,
    streak: Date.parse(date) - Date.parse(record.lastWin) === day ? record.streak + 1 : 1,
  };
}

const natural = (value: number) => Number.isSafeInteger(value) && value >= 0;

export function restore(board: Board, date: string, initial: Game, saved?: Save): Save {
  const result = { date, game: initial, seconds: 0, lastWin: '', streak: 0 };
  if (!saved) return result;
  if (typeof saved.lastWin === 'string' && Number.isFinite(Date.parse(saved.lastWin)) && natural(saved.streak)) {
    result.lastWin = saved.lastWin;
    result.streak = saved.streak;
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
