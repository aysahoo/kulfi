import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { playerNames, type Couple } from '@/lib/couple';
import { gameStorage } from '@/lib/game-storage';

export const coupleStorage = gameStorage<Couple>('kulfi-couple-v1');

function readCouple() {
  const saved = coupleStorage.load();
  const text = (value: unknown) => typeof value === 'string' ? value : '';
  return { first: text(saved?.first), second: text(saved?.second), anniversary: text(saved?.anniversary) };
}

export function useCouple() {
  const [couple, setCouple] = useState(readCouple);
  useFocusEffect(useCallback(() => { setCouple(readCouple()); }, []));
  return couple;
}

export function usePlayerNames() {
  return playerNames(useCouple());
}
