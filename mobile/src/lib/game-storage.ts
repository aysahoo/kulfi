import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

export function gameStorage<T>(key: string) {
  let temporary: T | undefined;

  function load(): T | undefined {
    if (temporary) return temporary;
    try {
      if (Platform.OS === 'web') return JSON.parse(localStorage.getItem(key) ?? 'null');
      const file = new File(Paths.document, key);
      if (file.exists) return JSON.parse(file.textSync());
    } catch {
      // A missing or unreadable save should not block today's game.
    }
  }

  function save(data: T) {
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
  return { load, save };
}
