import { gameStorage } from '../game-storage';
import type { Relay } from './engine';

export const relayStorage = gameStorage<Relay>('kulfi-relay-v1');
