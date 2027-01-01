# Kulfi design rules for agents

Apply this guide to every new or changed Kulfi screen, game, component, illustration and interaction in this repository. Read it before planning UI work. Preserve existing behavior, accessibility, navigation, saved progress and in-progress user edits. Follow explicit user changes to the design and update this guide when a decision becomes a lasting convention.

## What Kulfi should feel like

Kulfi is a playful two-player games app. Borrow Duolingo’s rounded shapes, bold type, tactile controls and immediate feedback. Keep Kulfi’s own identity. Use original illustrations of game objects. No Duolingo mascot, character art, logos, proprietary fonts or copied assets.

Keep the screen quiet around the game. Give each screen a clear heading and one obvious next action. Use whitespace to group related content. Avoid nested cards, extra badges, ornamental headers and repeated instructions. Write short, friendly, specific copy. Celebrate shared progress without guilt or invented rewards.

## Decisions to preserve

- **Games header** — One row with “Games” on the left and the raised search icon on the right. No avatar, wordmark, partner badge, connection status or “Play together” hero. Keep partner information in Profile.
- **Game library** — Two equal columns, 12 pt gutters and row gaps, even with a single game. Leave an unused slot empty. Each poster is one tappable button with a descriptive accessible name. Never put a separate Play button, category tag or white caption below the artwork.
- **Game posters** — Full-bleed color, 20 pt corners, a solid 5 pt lower edge and a short white name on the poster. Darken the lower artwork for contrast. Fit the entire foreground illustration, including shadows and sparkles, without stretching or clipping. Background decoration may bleed. Use “Crossword” on the poster and “Mini Crossword” in search, accessibility labels and gameplay.
- **Search** — Keep the raised close control in the search button’s position. Use a focused rounded input, full-width result rows and a useful empty state. Preserve search terms, clear behavior and return navigation.
- **Bottom navigation** — Preserve the existing compact icon-only bar. Earth on the left stays disabled until implemented, Games uses the center heart, Profile sits on the right. Search belongs to Games. Keep 30 pt icons, 64 pt tab height, safe-area handling, filled active #090909 and outlined inactive #B5B5B7. No visible labels, colored selection pills or extra divider. Retain accessible labels, tab events, haptics and selection animation.
- **Profile and settings** — Keep profile content grouped simply, with rounded avatars and clear settings rows. Keep unsupported and coming-soon actions visibly unavailable. Preserve platform-specific app icon selection, custom photo flows, launch artwork and developer previews.

## Implementation map

Paths below are relative to `mobile/src/`. Use existing shared components first. The implementation defines runtime values. Update the shared tokens and this guide together when changing the system. The older research guide in `docs/` is inspiration only. For icons use the geometry in `components/icons/ICON_STYLE.md` and follow the Kulfi bar and button decisions above over its legacy Journal examples.

| Area | Start here |
| --- | --- |
| Color, spacing, font fallback | `constants/theme.ts`, `hooks/use-theme.ts` |
| Fonts and text | `app/_layout.tsx`, `components/themed-text.tsx` |
| Controls | `components/raised-button.tsx`, `components/icons/icon-button.tsx` |
| Icons and animation | `components/icons/shapes.ts`, `components/icons/icon-tokens.ts`, `components/icons/motion.ts` |
| Library and navigation | `components/game-library.tsx`, `components/game-poster.tsx`, `components/game-tab-bar.tsx` |
| Gameplay | `app/play/crossword.tsx`, `components/crossword/` |
| Profile and settings | `app/(tabs)/profile.tsx`, `components/app-settings.tsx`, `components/settings-sheet.tsx`, `app/app-icon.tsx` |

## Palette

Use semantic keys from `Colors` and `SheetColors`. Avoid duplicating hex values in screen styles. Add shared roles to the theme when needed. Illustration-specific colors may stay with the artwork.

| Purpose | Tokens and current values |
| --- | --- |
| Canvas and surfaces | background #FFFFFF · backgroundElement #F2F7FB · border #DCE6EC |
| Text and icons | text #233546 · textSecondary #53697A · iconMuted #73899A |
| Selection and focus | accent #0877AB · sky #1CB0F6 · blueEdge #1394CF · backgroundSelected #DDF4FF |
| Primary action | button #58CC02 · buttonEdge #409A05 · onButton #153209 |
| Correct or solved | success #286613 · successTint #E1F8D3 |
| Error or retry | error #A6253A · errorTint #FFE6E9 |
| Illustration accents | heart #F54773 · gold #FFC800 · orange #FF9600 |
| Dark sheet surfaces | background #13232E · backgroundElement #203541 · backgroundSelected #164960 |
| Dark sheet foreground | text #F3F9FF · textSecondary #B6CBD8 · accent #71D5FF |

Keep the main app light and the existing dark settings sheets dark. Use dark lettering on bright green. Reserve bright colors for meaningful states. Communicate state with text, shape or an icon as well as color.

## Typography and layout

Use `ThemedText` and `useRoundedFont` for inputs. Use locally bundled Nunito SemiBold, ExtraBold and Black with the existing rounded system fallback. Keep the font loader and weight mapping centralized. Use sentence case for ordinary text and uppercase for short raised action labels. Keep numbers stable with tabular figures where supported.

| Role | Size / line height in logical units | Nunito weight |
| --- | --- | --- |
| Display title | 48 / 52 | 900 |
| Games and Search | 34 / 40 | 900 |
| Celebration subtitle | 32 / 44 | 900 |
| Page title | 21 / 27 | 900 |
| Poster title | 20 / 23 | 900 |
| Body | 17 / 24 | 600 |
| Button | 16 / 22 | 800 or 900 for raised labels |
| Metadata | 14 / 20 | 600 or 800 |

Use a 4 pt spacing rhythm. Prefer 8 pt within groups, 12–16 pt between controls and 24–32 pt between sections. Keep library margins at 20 pt, centered up to 560 pt wide, and gameplay up to 520 pt wide. Respect safe areas, short screens, keyboard clearance and font scaling. Allow wrapping and scrolling before shrinking text.

## Controls and motion

- Use `RaisedButton` for primary and secondary actions. Standard face 52 pt minimum, corners 16 pt, solid base 4 pt. Secondary buttons use a white face and 2 pt neutral border. Search and close use the compact secondary variant with a 46 × 44 pt face and blue icon.
- Keep hit areas stable while the face moves down 4 pt in 70 ms and returns in 120 ms. Trigger actions on release. Disabled actions stay flat and inactive. Use `IconButton` for ordinary navigation controls.
- Use the shared icon registry. Draw simple rounded silhouettes on the 20-unit grid with 2-unit strokes and round caps and joins. Default icon size is 24 pt. Provide at least 44 × 44 pt targets for standalone controls.
- Use a 54 pt minimum search input with 16 pt corners, 2 pt border and blue focus treatment. Keep selection changes free of layout shifts.
- Prefer Reanimated and the existing motion helpers. Icon press in/out is 85/145 ms, tab selection 165 ms, library entrance 260 ms and progress fill 320 ms. Preserve the poster press response of 3 pt travel and 0.985 scale. Honor system Reduce Motion. Avoid decorative loops and blocking transitions.
- Keep existing haptic feedback on supported devices. Avoid duplicate feedback. Essential information must remain available without sound, vibration or animation.

## Mini Crossword

Keep the timer, date, theme, turn indicator, solved count, progress bar, clue controls, keyboard and hint sheet usable together. Preserve crossing selection, clue switching, partner handoff, hints, daily rollover, persistence and streak logic.

- Give grid tiles rounded corners and solid lower edges. Highlight the current word in pale blue and active square in deep blue. Keep solved cells green and checked mistakes red. Retain accessible row, column, letter and status descriptions.
- Keep the raised keyboard compact and responsive. Show immediate key feedback. Use the clue panel for concise corrections. Keep previous and next clue controls accessible.
- Show progress as a rounded 12 pt track with a small highlight, numeric count and accessible value. Animate real progress only.
- Keep Check word secondary and disabled when unavailable. Reveal a letter is the primary hint action. Preserve dismissal and the hint count.
- Celebrate completion with Kulfi’s paired hearts, streak, time, words, hints, shared prompt and a single Back to games action. Keep the result readable with reduced motion.

## Word Relay

Keep Word Relay beside Crossword in the two-column library with its purple poster. Preserve the daily themed pair, five guesses per word, alternating players, first-word clue reward and independent local save. Use the shared keyboard and raised actions. Use green, gold and gray letter tiles with a labeled color legend and screen-reader descriptions. Keep ticks, crosses, arrows and emoji off the tiles and legend. Check short screens with the keyboard and Check word button visible. Use `mobile/src/lib/relay/` for rules and offline dictionary data. Retain the dictionary license.

## Before finishing UI work

1. Compare the changed screen with these decisions. Check narrow and standard phones, large text, tap targets, contrast, clipping and reduced motion where applicable.
2. Exercise the affected flows, including back navigation and relevant empty, disabled, error and success states. For gameplay changes, check save and resume.
3. From `mobile/`, run `npm run typecheck`, `npm run lint` and `node --test tests/*.mjs`. Report failures and any device or visual checks that were unavailable. Keep unrelated changes intact.
