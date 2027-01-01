import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import type { Save } from './daily';

const key = 'kulfi-crossword-v1';
let temporary: Save | undefined;

export function load(): Save | undefined {
  if (temporary) return temporary;
  try {
    if (Platform.OS === 'web') return JSON.parse(localStorage.getItem(key) ?? 'null');
    const file = new File(Paths.document, key);
    if (file.exists) return JSON.parse(file.textSync());
  } catch {
    // A missing or unreadable save should not block today's game.
  }
}

export function save(data: Save) {
  try {
    const raw = JSON.stringify(data);
    if (Platform.OS === 'web') localStorage.setItem(key, raw);
    else {
      const file = new File(Paths.document, key);
      if (!file.exists) file.create();
      file.writeSync(raw);
    }
    temporary = undefined;
    return true;
  } catch {
    temporary = data;
    return false;
  }
}
