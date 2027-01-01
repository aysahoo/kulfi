export const games = [
  { title: 'Mini Crossword', name: 'Crossword', route: '/play/crossword', poster: 'crossword', icon: 'crossword',
    daily: true, keywords: 'Daily puzzle',
    detail: 'Take turns solving today’s puzzle on one phone.' },
  { title: 'Word Relay', name: 'Word Relay', route: '/play/relay', poster: 'relay', icon: 'textFormat',
    daily: true, keywords: 'Daily puzzle',
    detail: 'Take turns guessing one five-letter word in five tries.' },
  { title: 'Dots & Boxes', name: 'Dots & Boxes', route: '/play/boxes', poster: 'boxes', icon: 'boxes',
    daily: false, keywords: 'dots boxes',
    detail: 'Connect dots and claim more boxes than your partner.' },
  { title: 'Four in a Row', name: 'Four in a Row', route: '/play/four', poster: 'four', icon: 'four',
    daily: false, keywords: '4 in a row',
    detail: 'Drop pieces and line up four in any direction.' },
] as const;
