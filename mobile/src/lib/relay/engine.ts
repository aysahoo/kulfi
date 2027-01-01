export const pairs = [
  ['By the sea', 'BEACH', 'WAVES'],
  ['Movie night', 'WATCH', 'FILMS'],
  ['In the sky', 'CLOUD', 'STORM'],
  ['At the bakery', 'BREAD', 'FLOUR'],
  ['Road trip', 'DRIVE', 'MILES'],
  ['Sweet treats', 'HONEY', 'SUGAR'],
  ['Night sky', 'STARS', 'COMET'],
  ['Art class', 'BRUSH', 'PAINT'],
  ['Morning routine', 'ALARM', 'AWAKE'],
  ['On stage', 'DANCE', 'MUSIC'],
  ['In the garden', 'PLANT', 'BLOOM'],
  ['Winter fun', 'SKATE', 'SNOWY'],
  ['Bedtime', 'SLEEP', 'DREAM'],
  ['At the zoo', 'TIGER', 'ZEBRA'],
  ['At the café', 'LATTE', 'CREAM'],
  ['Game night', 'CARDS', 'SCORE'],
  ['Rainy day', 'BOOTS', 'COATS'],
  ['Picnic basket', 'APPLE', 'GRAPE'],
  ['On the farm', 'SHEEP', 'HORSE'],
  ['Underwater', 'SHARK', 'WHALE'],
  ['Love notes', 'HEART', 'WRITE'],
  ['Celebration', 'PARTY', 'GIFTS'],
  ['Making a pizza', 'DOUGH', 'SAUCE'],
  ['In the woods', 'TREES', 'TRAIL'],
  ['Camping', 'TENTS', 'FLAME'],
  ['At school', 'CLASS', 'TEACH'],
  ['At the fair', 'RIDES', 'GAMES'],
  ['Around the house', 'CHAIR', 'TABLE'],
  ['Air travel', 'PLANE', 'PILOT'],
  ['Sing along', 'VOICE', 'SONGS'],
  ['Story time', 'BOOKS', 'PAGES'],
] as const;

export type Mark = 'exact' | 'near' | 'miss';
export const limit = 5;

export function score(word: string, answer: string): Mark[] {
  const remaining = answer.split('');
  const marks: Mark[] = Array.from(word, (letter, i) => {
    if (letter !== answer[i]) return 'miss';
    remaining[i] = '';
    return 'exact';
  });
  return marks.map((mark, i) => {
    if (mark === 'exact') return mark;
    const slot = remaining.indexOf(word[i]);
    if (slot < 0) return 'miss';
    remaining[slot] = '';
    return 'near';
  });
}

export type Relay = {
  date: string;
  round: 0 | 1;
  guesses: [string[], string[]];
  draft: string;
};

export function ended(guesses: string[], answer: string) {
  return guesses.length >= limit || guesses.includes(answer);
}

export function restoreRelay(date: string, answers: readonly string[], saved?: Relay): Relay {
  const fresh: Relay = { date, round: 0, guesses: [[], []], draft: '' };
  if (saved?.date !== date || (saved.round !== 0 && saved.round !== 1) ||
    typeof saved.draft !== 'string' || !/^[A-Z]{0,5}$/.test(saved.draft) ||
    !Array.isArray(saved.guesses) || saved.guesses.length !== 2 ||
    !saved.guesses.every((list, i) => Array.isArray(list) && list.length <= limit &&
      list.every(w => typeof w === 'string' && /^[A-Z]{5}$/.test(w)) &&
      !list.slice(0, -1).includes(answers[i]))) return fresh;
  if (saved.round === 1 ? !ended(saved.guesses[0], answers[0]) : saved.guesses[1].length > 0) return fresh;
  return saved;
}

export function submit(state: Relay, answer: string, words: ReadonlySet<string>): Relay | string {
  const list = state.guesses[state.round];
  if (ended(list, answer)) return state;
  if (state.draft.length !== 5) return 'Enter five letters.';
  if (!words.has(state.draft)) return 'Try another English word.';
  if (list.includes(state.draft)) return 'You already tried that word.';
  const guesses: Relay['guesses'] = [...state.guesses];
  guesses[state.round] = [...list, state.draft];
  return { ...state, guesses, draft: '' };
}
