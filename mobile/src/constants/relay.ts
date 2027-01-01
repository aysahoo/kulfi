import { Colors } from '@/constants/theme';

export const clues = {
  exact: { label: 'Right spot', color: Colors.successTint, tile: Colors.successTile, ink: Colors.success, edge: Colors.successEdge, rank: 3 },
  near: { label: 'Move it', color: Colors.goldTint, tile: Colors.goldTile, ink: Colors.onGoldTint, edge: Colors.gold, rank: 2 },
  miss: { label: 'No match', color: Colors.border, tile: Colors.border, ink: Colors.textSecondary, edge: Colors.neutralEdge, rank: 1 },
};
