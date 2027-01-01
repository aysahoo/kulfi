import { Colors } from '@/constants/theme';

export const clues = {
  exact: { label: 'Right spot', color: Colors.successTint, ink: Colors.success, edge: Colors.successEdge, rank: 3 },
  near: { label: 'Move it', color: '#FFF0BF', ink: '#754200', edge: Colors.gold, rank: 2 },
  miss: { label: 'No match', color: Colors.border, ink: Colors.textSecondary, edge: '#B9CBD6', rank: 1 },
};
