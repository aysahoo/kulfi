import { gameStorage } from '../game-storage';
import type { Save } from './daily';

export const { load, save } = gameStorage<Save>('kulfi-crossword-v1');
