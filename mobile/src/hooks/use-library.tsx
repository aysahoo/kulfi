import { File, Paths } from 'expo-file-system';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

type Library = { saved: string[]; custom: string[] };
const key = 'kulfi-questions';
function read(): Library {
  try {
    const raw = Platform.OS === 'web' ? localStorage.getItem(key) : new File(Paths.document, key).textSync();
    if (raw) return JSON.parse(raw);
  } catch {
    // First launch or unavailable storage.
  }
  return { saved: [], custom: [] };
}

const LibraryContext = createContext<Library & {
  toggle: (kind: keyof Library, question: string) => void;
  temporary: boolean;
} | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [library, setLibrary] = useState(read);
  const [temporary, setTemporary] = useState(false);
  function toggle(kind: keyof Library, question: string) {
    const list = library[kind];
    const next = { ...library, [kind]: list.includes(question) ? list.filter(q => q !== question) : [question, ...list] };
    setLibrary(next);
    try {
      const raw = JSON.stringify(next);
      if (Platform.OS === 'web') localStorage.setItem(key, raw);
      else {
        const file = new File(Paths.document, key);
        if (!file.exists) file.create();
        file.writeSync(raw);
      }
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }
  return <LibraryContext.Provider value={{ ...library, temporary, toggle }}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const library = useContext(LibraryContext);
  if (!library) throw new Error('Missing LibraryProvider');
  return library;
}
