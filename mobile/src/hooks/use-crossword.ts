import * as Haptics from 'expo-haptics';
import { useIsFocused } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';

import { dailyIndex, recordWin, restore } from '@/lib/crossword/daily';
import { type Action, type Game, buildBoard, newGame, play, progress } from '@/lib/crossword/engine';
import { puzzles } from '@/lib/crossword/puzzles';
import { load, save } from '@/lib/crossword/storage';
import { finishGame } from '@/lib/play-streak';
import { todayISO } from '@/lib/format';

export function usePuzzleDay() {
  const focused = useIsFocused();
  const [active, setActive] = useState(AppState.currentState !== 'background');
  const [date, setDate] = useState(todayISO);
  useEffect(() => {
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') setDate(todayISO());
      setActive(state === 'active');
    });
    return () => listener.remove();
  }, []);
  useEffect(() => {
    if (!focused || !active) return;
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const delay = date === todayISO() ? midnight.getTime() - now.getTime() + 100 : 0;
    const id = setTimeout(() => setDate(todayISO()), delay);
    return () => clearTimeout(id);
  }, [focused, active, date]);
  return { date, running: focused && active };
}

export function useCrossword(date: string, running: boolean) {
  const puzzle = puzzles[dailyIndex(date, puzzles.length)];
  const board = useMemo(() => buildBoard(puzzle), [puzzle]);
  const [data, setData] = useState(() => restore(board, date, newGame(board), load()));
  const [temporary, setTemporary] = useState(false);
  const { game, seconds } = data;
  const status = useMemo(() => progress(board, game), [board, game]);
  const lastGame = useRef<Game | null>(null);
  const latest = useRef(data);

  useEffect(() => {
    latest.current = data;
    // Save edits immediately and checkpoint the clock without writing every second.
    if (lastGame.current !== game || seconds % 5 === 0 || !running) {
      setTemporary(!save(data));
      lastGame.current = game;
    }
  }, [data, game, running, seconds]);
  useEffect(() => () => { save(latest.current); }, []);

  useEffect(() => {
    if (!running || status.complete) return;
    const id = setInterval(() => setData(prev => ({ ...prev, seconds: prev.seconds + 1 })), 1000);
    return () => clearInterval(id);
  }, [running, status.complete]);

  useEffect(() => {
    if (status.complete) finishGame(date);
  }, [date, status.complete]);

  const previousCount = useRef(status.solved.length);
  useEffect(() => {
    if (previousCount.current < status.solved.length && Platform.OS !== 'web') {
      const feedback = status.complete ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.selectionAsync();
      void feedback.catch(() => {});
    }
    previousCount.current = status.solved.length;
  }, [status]);

  function act(action: Action) {
    setData(prev => {
      const next = play(board, prev.game, action);
      if (next === prev.game) return prev;
      const record = progress(board, next).complete ? recordWin(prev, date) : {};
      return { ...prev, ...record, game: next };
    });
  }
  return { ...data, ...status, record: data, puzzle, board, act, temporary };
}
