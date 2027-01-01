// Grow each open corner from both tips until they meet at the inner QR corner.
export function scanCorners(t: number) {
  'worklet';
  const corner = (right: boolean, bottom: boolean) => {
    const p = (x: number, y: number) =>
      `${(right ? 20 - x : x).toFixed(3)} ${(bottom ? 20 - y : y).toFixed(3)}`;
    const radius = 2.3 - 1.3 * t;
    const edge = 7 + 0.5 * t;
    const tip = 3 + 3.5 * t;
    const bend = 7 - 0.5 * t;
    const mid = 3 + 4.25 * t;
    return `M${p(mid, 7 + 0.25 * t)}Q${p(3 + 4 * t, edge)} ${p(tip, edge)}
      L${p(3 + t, edge)}Q${p(3, edge)} ${p(3, bend)}
      L${p(3, 3 + radius)}Q${p(3, 3)} ${p(3 + radius, 3)}
      L${p(bend, 3)}Q${p(edge, 3)} ${p(edge, 3 + t)}
      L${p(edge, tip)}Q${p(edge, 3 + 4 * t)} ${p(7 + 0.25 * t, mid)}`;
  };
  return corner(false, false) + corner(true, false) + corner(false, true);
}

// The scan line and fourth corner contract into opposite tiles in the small grid.
export function scanDetails(t: number) {
  'worklet';
  const line = (x: number, y: number, target: number) =>
    `${(x + (target - x) * t).toFixed(3)} ${(y + (target - y) * t).toFixed(3)}`;
  return `M${line(6, 10, 12.625)}L${line(14, 10, 12.625)}
    M${line(17, 13, 16.875)}L${line(17, 14.7, 16.875)}
    Q${line(17, 17, 16.875)} ${line(14.7, 17, 16.875)}L${line(13, 17, 16.875)}`;
}
