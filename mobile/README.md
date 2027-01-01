# Kulfi

Run `npm ci` and `npm start` from this directory. Use `npm run web` for the browser preview. Use `npm run ios` or `npm run android` for a native build with launcher icon support.

## Project structure

- `src/app/(tabs)` contains Calendar, Games and Collections. Each tab owns its stack layout.
- `src/app/play/[id].tsx` runs a deck. Add decks to `src/lib/games.ts` and wire their icons and rows into Games and Collections.
- `src/app/play/crossword.tsx` runs Mini Crossword on one device. The 30 puzzles in `src/lib/crossword/puzzles.ts` rotate at local midnight. A dot blocks a cell. Each answer needs one clue, and the engine derives numbering and crossings from the grid. Run `node --test tests/crossword.test.mjs` with Node 22.18+ to validate the puzzles and gameplay.
- `src/hooks/use-library.tsx` stores bookmarks and custom questions locally. There is no sign-in or cross-device sync.
- `src/constants/theme.ts`, `src/global.css` and `src/components/icons` contain the shared visual system. Profile includes the icon gallery and splash previews in development.
- `modules/journal-app-icon` and `plugins/with-journal-app-icons.js` configure the native launcher icons.

Run `npm run typecheck`, `npm run lint` and `npx expo export --platform all` to verify the frontend. Replace the placeholder application ID before distribution.
