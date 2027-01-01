// Keep the original order so existing two-round saves can resume their active word.
const pairs = [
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

export const words = [...pairs.map(pair => pair[1]), ...pairs.map(pair => pair[2])];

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
  answer: string;
  starter: 1 | 2;
  guesses: string[];
  draft: string;
};

type LegacyRelay = {
  date: string;
  round: 0 | 1;
  guesses: [string[], string[]];
  draft: string;
};

export function ended(guesses: string[], answer: string) {
  return guesses.length >= limit || guesses.includes(answer);
}

function validGuesses(list: string[], answer: string) {
  return Array.isArray(list) && list.length <= limit &&
    list.every(w => typeof w === 'string' && /^[A-Z]{5}$/.test(w)) &&
    !list.slice(0, -1).includes(answer);
}

export function restoreRelay(date: string, index: number, saved?: Relay | LegacyRelay): Relay {
  const fresh: Relay = { date, answer: words[index], starter: 1, guesses: [], draft: '' };
  if (saved?.date !== date || typeof saved.draft !== 'string' || !/^[A-Z]{0,5}$/.test(saved.draft)) return fresh;

  const [, first, second] = pairs[index % pairs.length];
  if ('round' in saved) {
    const { round, guesses, draft } = saved;
    if ((round !== 0 && round !== 1) || !Array.isArray(guesses) || guesses.length !== 2 ||
        !validGuesses(guesses[0], first) || !validGuesses(guesses[1], second) ||
        (round === 1 ? !ended(guesses[0], first) : guesses[1].length > 0)) return fresh;
    return {
      date, answer: round === 0 ? first : second, guesses: guesses[round], draft,
      starter: round === 1 && guesses[0].length % 2 ? 2 : 1,
    };
  }
  if ((saved.answer !== first && saved.answer !== second) || (saved.starter !== 1 && saved.starter !== 2) ||
      !validGuesses(saved.guesses, saved.answer)) return fresh;
  return saved;
}

export function submit(state: Relay, dictionary: ReadonlySet<string>): Relay | string {
  if (ended(state.guesses, state.answer)) return state;
  if (state.draft.length !== 5) return 'Enter five letters.';
  if (!dictionary.has(state.draft)) return 'Try another English word.';
  if (state.guesses.includes(state.draft)) return 'You already tried that word.';
  return { ...state, guesses: [...state.guesses, state.draft], draft: '' };
}
