# Miliyo design rules for agents

Apply this guide to every new or changed Miliyo screen, game, component, illustration and interaction in this repository. Read it before planning UI work. Preserve existing behavior, accessibility, navigation, saved progress and in-progress user edits. Follow explicit user changes to the design and update this guide when a decision becomes a lasting convention.

## What Miliyo should feel like

Miliyo is a playful two-player games app. Borrow Duolingo’s rounded shapes, bold type, tactile controls and immediate feedback. Keep Miliyo’s own identity. Use original illustrations of game objects. No Duolingo mascot, character art, logos, proprietary fonts or copied assets.

Keep the screen quiet around the game. Give each screen a clear heading and one obvious next action. Use whitespace to group related content. Avoid nested cards, extra badges, ornamental headers and repeated instructions. Write short, friendly, specific copy. Celebrate shared progress without guilt or invented rewards.

## Decisions to preserve

- **Games header** — Show only the standalone starry-eyed white cloud on the left. Keep the lowercase miliyo wordmark and its heart dots on the splash screen. Keep Games as the accessible heading. Play on return to Games and on logo tap. Show the settled header after the launch animation. Show the final artwork without replay with Reduce Motion. Keep game search unavailable for now. Keep names and anniversary editing in Profile. Omit the date, relationship duration and daily progress panel on Games.
- **Launch** — Use the purple cloud as the default launcher icon. Play the shared cloud and miliyo animation once on black for the default splash. Preserve alternate selections and show the settled mark with Reduce Motion.
- **Homepage** — Show the daily streak only in the Games header aligned right and centered vertically with the logo. Retain the full streak label for screen readers. Pairing belongs to onboarding. Treat the main tabs as already paired. Place a single 36 pt partner avatar 16 pt to the right of the streak with no subtitle or surrounding control. Use Miliyo violet with a white account silhouette for the partner in Games and Profile. Place a 7 pt solid presence dot at the bottom right with 2 pt of canvas separation. Fade between green Colors.presenceOnline for online and gray Colors.iconMuted for offline. Hide the dot when unknown. Omit avatar rings and pulsing. Keep the full presence label accessible and show the matching status under the partner in Profile. Keep the partner name in Profile. Finishing any game counts once per local day. Never infer presence from a saved name. Use the shared online preview in development with a switch under Profile → Developer. Omit presence when unknown. Keep pairing prompts out of the main tabs. Group posters under “Daily games” and “Head to head”.
- **Game library** — Two equal columns, 12 pt gutters and row gaps, even with a single game. Leave an unused slot empty. Each poster is one tappable button with a descriptive accessible name. Mark today’s completed daily puzzles, including an exhausted Word Relay, with a 24 pt completedPuzzle green circle, white outline and white check 10 pt from the top right. Include completion in the poster label. Leave head-to-head posters unmarked. Never put a separate Play button, category tag or white caption below the artwork.
- **Game posters** — Full-bleed color, 20 pt corners, a solid 5 pt lower edge and a short white name on the poster. Darken the lower artwork for contrast. Fit the entire foreground illustration, including shadows and sparkles, without stretching or clipping. Background decoration may bleed. Use “Crossword” on the poster and “Mini Crossword” in accessibility labels and gameplay.
- **Bottom navigation** — Preserve the existing compact icon-only bar. Earth on the left stays disabled until implemented, Games uses the center heart, Profile uses the simple head-and-shoulders account icon without a surrounding circle on the right. Keep 30 pt icons, 64 pt tab height, safe-area handling, filled active icons in the progress bar color Colors.primary, all inactive icons including disabled Earth in Colors.iconMuted at full opacity. No visible labels, colored selection pills or extra divider. Retain accessible labels, tab events, haptics and selection animation.
- **Profile and settings** — Use the shared TabScreen header and margins for Games and Profile. Profile’s raised close button returns to Games. Keep the paired avatars together on soft pink, stack them for large text and show Appearance as one segmented control with centered labels and no checkmark. Use a plain App icon row with the current preview on supported platforms. Keep developer previews collapsed under Developer by default and separate the section with whitespace only. Keep unsupported and coming-soon actions visibly unavailable. Preserve platform-specific app icon selection, custom photo flows, launch artwork and developer previews.

## Implementation map

Paths below are relative to `mobile/src/`. Use existing shared components first. The implementation defines runtime values. Update the shared tokens and this guide together when changing the system. The older research guide in `docs/` is inspiration only. For icons use the geometry in `components/icons/ICON_STYLE.md` and follow the Miliyo bar and button decisions above over its legacy Journal examples.

| Area | Start here |
| --- | --- |
| Color, spacing, font fallback | `constants/theme.ts`, `constants/palette.ts`, `hooks/use-theme.ts` |
| Fonts and text | `app/_layout.tsx`, `components/themed-text.tsx` |
| Controls | `components/raised-button.tsx`, `components/icons/icon-button.tsx` |
| Icons and animation | `components/icons/shapes.ts`, `components/icons/icon-tokens.ts`, `components/icons/motion.ts` |
| Library and navigation | `components/tab-screen.tsx`, `components/game-library.tsx`, `components/game-poster.tsx`, `components/game-tab-bar.tsx` |
| Gameplay | `components/game-header.tsx`, `app/play/crossword.tsx`, `components/crossword/` |
| Profile and settings | `app/(tabs)/profile.tsx`, `components/app-settings.tsx`, `components/settings-sheet.tsx`, `app/app-icon.tsx` |

## Palette

Define UI colors in `mobile/src/constants/palette.ts`. Read theme roles through `useTheme()` or `themed()`. Use `SheetColors` and `SheetOverlays` for fixed dark sheets. Keep illustration colors with the artwork. Lint checks color literals and direct light or dark palette imports in screens and components. Extend `tests/appearance.test.mjs` when adding foreground and surface combinations.

Use `usePlayers()` for every turn label, piece, winning line and score. Player 1 uses raspberry hearts and Player 2 uses blue stars. Use each player's ink on the canvas and tinted areas, color for pieces and lines, and fill for the active score. Use `berryText` for shared victory headings, `success` for correct answers, and `accent` for focus borders. Keep sky blue for artwork.

| Purpose | Tokens and current values |
| --- | --- |
| Canvas and surfaces | background #FFFFFF · backgroundElement #F2F7FB · border #DCE6EC |
| Board and overlay | line #CFDBE4 · scrim #13232E88 · selectionEdge #9EDFFF |
| Feedback borders | successBorder #B1E0C9 · errorBorder #DA6674 · neutralEdge #B9CBD6 |
| Word Relay tiles and answer | goldTile #FFE17A · successTile #A5EA78 · berryText #D51F60 |
| Gold feedback | goldTint #FFF0BF · onGoldTint #754200 |
| Puzzle completion | completedPuzzle #00875A in both modes |
| Partner presence | presenceOnline #00875A in light mode · #45DC97 in dark mode |
| Text and icons | text #233546 · textSecondary #53697A · iconMuted #73899A |
| Selection and focus | accent #0877AB · selectedText #076CA0 · activeBlue #0877AB · backgroundSelected #DDF4FF |
| Playing pieces | heart #FF477E · star #078FCF · onPiece #FFFFFF |
| Poster blues | sky #1CB0F6 · blueEdge #1394CF |
| Primary action | primary #FF477E · button #D51F60 · buttonEdge #AC164B · onButton #FFFFFF |
| Secondary action | primaryTint #FFF0F5 · secondaryButtonEdge #F5BDD1 · onSecondaryButton #A91B51 |
| Correct or solved | success #286613 · successEdge #58CC02 · successTint #E1F8D3 |
| Error or retry | error #A6253A · errorTint #FFE6E9 |
| Streak | streakFlame #F66A14 · streakCore #FFDA68 · roseCore #FFD2E1 · violetCore #E6D8FF · streakText #BE4B13 |
| Illustration accents | primaryTint #FFF0F5 · secondary #965CFF · heart #FF477E · gold #FFC800 · orange #FF9600 |
| Dark sheet surfaces | background #13232E · backgroundElement #203541 · backgroundSelected #164960 |
| Dark sheet foreground | text #F3F9FF · textSecondary #B6CBD8 · accent #71D5FF |

Follow the system appearance by default and save System, Light or Dark in Profile. Use `useTheme` and `themed` styles for screens and controls. Keep posters and launch artwork fixed and existing dark settings sheets dark. The table lists light defaults. Dark mode uses the sheet palette, berry and blue tints, and lighter feedback text. Use `berryText` for raspberry lettering, `selectedText` on blue tints, `activeBlue` for blue fills with white text, and `boardFace` for Four in a Row. Use bright raspberry for progress bars, deep raspberry with white lettering for primary buttons, soft pink for shared moments and violet for secondary accents. Keep blue for selections and focus. Keep green for correct answers and solved tiles. Reserve bright colors for meaningful states. Communicate state with text, shape or an icon as well as color.

## Typography and layout

Use `ThemedText` and `useRoundedFont` for inputs. Use locally bundled Nunito SemiBold, ExtraBold and Black with the existing rounded system fallback. Keep the font loader and weight mapping centralized. Use sentence case for ordinary text and uppercase for short raised action labels. Keep numbers stable with tabular figures where supported.

| Role | Size / line height in logical units | Nunito weight |
| --- | --- | --- |
| Display title | 48 / 52 | 900 |
| Games and Profile | 34 / 40 | 900 |
| Celebration subtitle | 32 / 44 | 900 |
| Page title | 21 / 27 | 900 |
| Poster title | 20 / 23 for all games, 18 / 23 below 350 pt screen width | 900 |
| Body | 17 / 24 | 600 |
| Button | 16 / 22 | 800 or 900 for raised labels |
| Metadata | 14 / 20 | 600 or 800 |

Use a 4 pt spacing rhythm. Prefer 8 pt within groups, 12–16 pt between controls and 24–32 pt between sections. Keep library margins at 20 pt, centered up to 560 pt wide, and gameplay up to 520 pt wide. Respect safe areas, short screens, keyboard clearance and font scaling. Allow wrapping and scrolling before shrinking text.

## Controls and motion

- Use `RaisedButton` for primary and secondary actions. Standard face 52 pt minimum, corners 16 pt, solid base 4 pt. Secondary text buttons use a soft pink face, 2 pt pink border and berry lettering. The close button keeps the compact white 46 × 44 pt face, neutral border and blue icon.
- Keep hit areas stable while the face moves down 4 pt in 70 ms and returns in 120 ms. Trigger actions on release. Disabled actions stay flat and inactive. Use `IconButton` for ordinary navigation controls.
- Use the shared icon registry. Draw simple rounded silhouettes on the 20-unit grid with 2-unit strokes and round caps and joins. Default icon size is 24 pt. Provide at least 44 × 44 pt targets for standalone controls.
- Prefer Reanimated and the existing motion helpers. Icon press in/out is 85/145 ms, tab selection 165 ms, library entrance 260 ms and progress fill 320 ms. Preserve the poster press response of 3 pt travel and 0.985 scale. Honor system Reduce Motion. Avoid blocking transitions and decorative loops except for the streak flame.
- Keep existing haptic feedback on supported devices. Avoid duplicate feedback. Essential information must remain available without sound, vibration or animation.

Use Profile names for turns, wins and accessible player labels. Fall back independently to Player 1 and Player 2. During play, Back opens GamePause with Resume and Leave game. Center the borderless dialog up to 344 pt wide. Use the current turn as the only visible heading. Keep all turn labels text-only in the player’s ink, both in gameplay and when paused. Announce “Game paused” to screen readers. Keep action labels icon-free, with Resume primary and Leave game a quiet text exit. Skip it before the first move and after completion. Pause the crossword clock in this dialog. Resume keeps the board. Leave game discards unfinished progress in all games, including drafts, guesses, crossword hints and elapsed time. Explain the reset in the dialog. Preserve daily results, streaks and recovery after interruptions. Head-to-head matches last only for the current session. Offer Start new game inside the pause dialog and explain that restarting or leaving clears the match. Omit header restart controls.

Use GameHeader for all games. Keep the 21/27 title centered in a 48 pt minimum row with matching 46 pt slots for Back and the game action or round count. Back uses the compact white RaisedButton with a blue chevron.

## Streaks

Use the shared Streak component for daily play and Mini Crossword completion. Center the 32 pt flame and bold 22 pt count on a 32 pt line beside the 36 pt partner avatar in Games. Use a 26 pt flame with a bold 20 pt count on Mini Crossword completion. Keep the rounded orange flame and warm yellow center on the canvas without a pill. Loop the flame tips and core continuously while the screen is focused and the app is active. Keep the base and number still and skip motion with Reduce Motion. Keep the flame and count display-only. Omit shine, stars, orbiting decorations and the streak detail screen. Preserve saved color preferences and keep the two counts independent. Name the streak in its screen reader label.

## Mini Crossword

Use one status row for elapsed time, current turn and solved fraction. Keep the date, theme and hint actions inside the help sheet. Center the square grid and show only the clue number, direction, clue and necessary feedback above the keyboard. Omit letter counts, decorative markers and instructional copy. Preserve crossing selection, clue switching, partner handoff, hints, daily rollover, persistence and streak logic.

- Use the shared LetterTile with Word Relay for rounded faces, curved lower edges and full-width centered letters. Highlight the current word in pale blue and active square in deep blue. Anchor clue numbers to the square so borders never shift them. Keep solved cells green. Use a pale red face, red letter and curved red base for checked mistakes, with a neutral clue number and no red outline. Retain accessible row, column, letter and status descriptions.
- Keep the shared raised keyboard compact with 12 pt side margins and rounded corners. Align the clue panel to the keyboard and leave 8 pt between them. Show immediate key feedback. Use the clue panel for concise corrections. Keep previous and next clue controls accessible.
- Center the 21/27 Mini Crossword title between Back and the matching raised blue info control for hints and puzzle details. Leave at least 8 pt on either side of the title and 12 pt before the status row. Use 24 pt icons with at least 44 pt targets, a 16 pt turn label and 14 pt tabular numbers. Keep the rounded 16 pt progress bar below the status row. Use a raspberry fill with a small highlight, numeric count and accessible value. Animate real progress only.
- Keep Check word secondary and disabled when unavailable. Reveal a letter is the primary hint action. Preserve dismissal and the hint count.
- Celebrate completion with a deep raspberry heading, Miliyo’s paired hearts, streak, time, words, hints, shared prompt and a single Back to games action. Keep the result readable with reduced motion.

## Word Relay

Keep Word Relay beside Crossword in the two-column library with its purple poster. Use one daily five-letter word, five shared guesses, alternating players and an independent local save. Omit round counters and second-word prompts. End with one result and Back to games. Use the shared keyboard and raised actions. Use green, gold and gray letter tiles with rounded lower edges and screen-reader descriptions. Keep future rows pale and mark the next letter with a blue underline. Show only the current turn or a validation error above the board. Omit hints, theme banners, color legends, repeated player numbers, symbols and emoji. Check short screens with the keyboard and Check word button visible. Use `mobile/src/lib/relay/` for rules and offline dictionary data. Retain the dictionary license.

## Dots & Boxes

Use a warm orange poster with two joined boxes, a heart and a star. Keep the two-player, same-device match independent of daily puzzles. Give each available line a distinct tap target. Use pale rounded spaces, then show ownership with raspberry hearts and blue stars on matching tints. Group the score badges and turn label in one row directly above the board. Fill the active score badge. Celebrate new wins with a single small burst over the winning boxes, skipping Reduce Motion. Show the short rule only before the first move. Closing one or two boxes keeps the turn. Alternate starters on rematch.

## Four in a Row

Keep the golden-yellow poster beside Dots & Boxes. Two players take turns dropping raspberry hearts and blue stars into seven columns on a six-row board. Keep the playing pieces flat, with centered symbols and no bottom shadow. Make each column one accessible target. Show falling pieces behind the board, visible only through the circular openings. Accelerate new pieces under gravity, give one small rebound proportional to drop height and trigger haptics on first contact. Stagger rapid drops in the same column. Place pieces immediately with Reduce Motion. After the last piece settles, connect the winning symbols in their player color, dim the remaining slots and announce the result. Use one small confetti burst around a new winning line only, skipping it with Reduce Motion. Alternate starters on rematch.

## Before finishing UI work

1. Compare the changed screen with these decisions. Check narrow and standard phones, large text, tap targets, contrast, clipping and reduced motion where applicable.
2. Exercise the affected flows, including back navigation and relevant empty, disabled, error and success states. For gameplay changes, check save and resume.
3. From `mobile/`, run `npm run typecheck`, `npm run lint` and `node --test tests/*.mjs`. Report failures and any device or visual checks that were unavailable. Keep unrelated changes intact.
