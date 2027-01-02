export const flames = [
  { name: 'Classic', days: 0, shell: 'streakFlame', core: 'streakCore' },
  { name: 'Rose', days: 30, shell: 'primary', core: 'roseCore' },
  { name: 'Violet', days: 60, shell: 'secondary', core: 'violetCore' },
] as const;

export type Flame = typeof flames[number];

export function selectedFlame(best: number, preference: unknown): Flame {
  return flames.find(flame => flame.name === preference && flame.days <= best) ?? flames[0];
}
