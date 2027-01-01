// Gravity in board rows per second squared keeps the timing consistent across phones.
const gravity = 132;
const restitution = 0.18;

export function dropMotion(distanceInRows: number) {
  const fallMs = 1000 * Math.sqrt(2 * distanceInRows / gravity);
  // A collision retains a fraction of speed, so rebound height scales with its square.
  const riseMs = fallMs * restitution;
  const reboundRows = distanceInRows * restitution ** 2;
  return { fallMs, riseMs, reboundRows };
}

// Leave enough time for the previous piece to settle before its neighbor lands.
export function nextRelease(start: number, distanceInRows: number) {
  const { fallMs, riseMs } = dropMotion(distanceInRows);
  const following = dropMotion(distanceInRows - 1);
  return start + Math.max(dropMotion(1).fallMs, fallMs + 2 * riseMs - following.fallMs);
}
