import { streakSummary, dailyIndex, recordWin, type RecordBook } from './crossword/daily';
import { load } from './crossword/storage';
import { todayISO } from './format';
import { gameStorage } from './game-storage';
import { ended, restoreRelay, words } from './relay/engine';
import { relayStorage } from './relay/storage';

const storage = gameStorage<RecordBook>('kulfi-play-streak-v1');

function valid(record?: RecordBook): record is RecordBook {
  return !!record && Number.isSafeInteger(record.streak) && record.streak > 0 &&
    typeof record.lastWin === 'string' && Number.isFinite(Date.parse(record.lastWin));
}

// Older head-to-head saves have no date. Only dated puzzles can seed the streak.
function readRecord(): RecordBook {
  const saved = storage.load();
  if (valid(saved)) return saved;
  const puzzle = load();
  let record = valid(puzzle)
    ? { lastWin: puzzle.lastWin, streak: puzzle.streak }
    : { lastWin: '', streak: 0 };
  const relay = relayStorage.load();
  if (relay && typeof relay.date === 'string' && Number.isFinite(Date.parse(relay.date)) && relay.date > record.lastWin) {
    const game = restoreRelay(relay.date, dailyIndex(relay.date, words.length), relay);
    if (ended(game.guesses, game.answer)) record = recordWin(record, game.date);
  }
  if (record.streak) storage.save(record);
  return record;
}

export function playStreak(date: string) {
  return streakSummary(readRecord(), date);
}

export function finishGame(date = todayISO()) {
  const record = readRecord();
  if (record.lastWin < date) storage.save(recordWin(record, date));
}
