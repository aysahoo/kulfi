# Memory Journal icon style

Draw original icons with bold, softly rounded silhouettes and a slightly playful feel. Use simple shapes that read at a glance. The grid follows [Nucleo Micro Bold](https://nucleoapp.com/micro-bold-icons). Corner radii and spacing targets are Memory Journal design choices.

## Geometry

[icon-tokens.ts](icon-tokens.ts) defines the shared geometry and display sizes.

| Property | Default |
| --- | --- |
| SVG viewBox | `0 0 20 20` |
| Live drawing area | 16 × 16 units, including the visible stroke |
| Optical inset | 2 units on each side |
| Outline stroke | 2 units, with round caps and joins |
| Outer radius | 3.5 units for rounded containers |
| Inner radius | 1.5 units for small corners and cutouts |
| Internal gaps | Aim for at least 2 units of visible space between separate details |
| Display size | 24 pt for standard controls and 28 pt for bottom navigation |

- Place the centerline of a 2-unit outline at least 3 units from the canvas edge to preserve the inset.
- Adjust curves, stroke placement, and visual centering by eye. Check a new silhouette beside existing icons of similar weight.
- Keep essential details large enough to survive scaling. Remove details that merge or disappear at 16 pt.
- Draw recognizable outline and filled variants where both are useful. Simple marks such as plus, check, and chevron can use a single rounded stroke. Use transparent cutouts in compound filled paths with the even-odd fill rule so the details work on light and dark surfaces.

## Add or update an icon

1. Look for a matching glyph in [shapes.ts](shapes.ts). Add new geometry to `iconShapes` only when an existing glyph does not fit.
2. Use a descriptive camelCase key. Put stroked geometry in `outline`, optional solid details for the outline in `dots`, and the optional filled silhouette in `filled`. The registry supplies the `IconName` type and the gallery automatically lists new entries.
3. Render with `Icon` from `@/components/icons` and pass the color from the screen's theme or existing palette. Use a per-icon size or stroke override only when it improves legibility in that placement. Keep the geometry in the shared registry.
4. Use [IconButton](icon-button.tsx) for standalone icon actions where it fits. Give the button a descriptive accessibility label and at least a 44 × 44 pt touch target. For press or state motion, reuse [motion.ts](motion.ts) and respect the system Reduce Motion setting.

## App conventions

- Keep the Journal heart centered in the bottom bar. Use filled `#090909` for active tabs and outlined `#B5B5B7` for inactive tabs. The white bar has a subtle `#F0F0F0` separator, with the tab icons centered as a group.
- Use plain transparent or solid-color controls throughout the app. Use [stack-header-actions.tsx](../stack-header-actions.tsx) for stack navigation buttons so iOS does not add a Liquid Glass background.
- Use [ProfileAvatar](../profile-avatar.tsx) for the circular Profile photo and the solid-color sparkle fallback.
- Use 28 pt leading icons and 20 pt trailing chevrons in Profile Settings, both in soft gray (`#969AA1`). The Name row uses the simple head-and-shoulders Account glyph.
- Use the same soft gray for top-bar Back buttons and the Memory Collections list chevrons and add control.
- Keep the Add Memory action a 54 pt black circle with a thick, rounded white plus.
- Keep existing Memory Collections colors, including the golden yellow `#FFB800` for the Bucket List star.

## Review before shipping

- Open **Settings → Icon gallery** in a development build. Compare the new glyph at 16, 24, and 28 pt and check both variants where available.
- Verify the icon in its actual control. Check optical alignment, stroke weight, cutouts, theme color, and any pressed or selected states.
- Run `npx expo lint` and `npx tsc --noEmit` from `mobile`.
