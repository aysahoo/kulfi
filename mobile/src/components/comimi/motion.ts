// Seconds on one linear clock. The first letter's landing cues the cloud's
// reaction, and the last letter cues the heart dots and closing blink.
export const firstLanding = 1.42;
export const stagger = 0.075;
export const lastLanding = firstLanding + 5 * stagger;
export const duration = lastLanding + 0.72;

export function ease(t: number, start: number, end: number) {
  'worklet';
  const p = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return p * p * (3 - 2 * p);
}

export function pulse(t: number, start: number, peak: number, end: number) {
  'worklet';
  return ease(t, start, peak) - ease(t, peak, end);
}
