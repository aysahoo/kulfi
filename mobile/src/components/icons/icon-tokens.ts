// Micro Bold proportions on a 20-unit grid. Corner radii are Memory Journal tokens.
export const iconTokens = {
  canvas: 20,
  opticalInset: 2,
  strokeWidth: 2,
  outerRadius: 3.5,
  innerRadius: 1.5,
  minGap: 2,
  standardSize: 24,
  navigationSize: 28,
  cap: 'round',
  join: 'round',
} as const;

export const iconMotion = {
  pressIn: 85,
  pressOut: 145,
  selection: 165,
  completion: 180,
  morph: 220,
} as const;
