import { Colors, type Palette } from '@/constants/theme';
import { themed } from '@/hooks/use-theme';

const buildClues = (colors: Palette) => ({
  exact: { label: 'Right spot', color: colors.successTint, tile: colors.successTile, ink: colors.success, edge: colors.successEdge, rank: 3 },
  near: { label: 'Move it', color: colors.goldTint, tile: colors.goldTile, ink: colors.onGoldTint, edge: colors.gold, rank: 2 },
  miss: { label: 'No match', color: colors.border, tile: colors.border, ink: colors.textSecondary, edge: colors.neutralEdge, rank: 1 },
});

export const clues = buildClues(Colors);
export const useClues = themed(buildClues);
