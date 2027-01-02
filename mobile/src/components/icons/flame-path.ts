// The lower curves stay fixed. Only the two tips and the core follow the draft.
export function flamePath(t: number, intensity = 1) {
  'worklet';
  // Whole cycles keep position and velocity continuous across the loop.
  const phase = 2 * Math.PI * t;
  const sway = intensity * (0.95 * Math.sin(5 * phase) + 0.25 * Math.sin(8 * phase));
  const rise = intensity * (0.55 * Math.sin(6 * phase) + 0.2 * Math.sin(3 * phase));
  const side = intensity * (0.6 * Math.sin(7 * phase));
  return 'M10 18C5.9 18 3 15.1 3 11.3'
    + `C3 9 4.1 6.9 ${5.8 + side * 0.5} ${5.3 - side}c.4-.4 1.1-.2 1.15.4`
    + 'Q7.05 7 7.9 7.8'
    + `C9.4 6.2 ${9.7 + sway * 0.6} 4.5 ${9.4 + sway} ${2.9 - rise}c-.12-.7.5-1.1 1.1-.8`
    + `C${14.5 + sway * 0.4} 4.2 17 7.6 17 11.3C17 15.1 14.1 18 10 18Z`;
}

export function corePath(t: number, intensity = 1) {
  'worklet';
  const phase = 2 * Math.PI * t;
  const x = 9.95 + intensity * (0.55 * Math.sin(5 * phase) + 0.15 * Math.sin(9 * phase));
  const y = 9.05 - intensity * (0.6 * Math.sin(6 * phase) + 0.2 * Math.sin(4 * phase));
  return `M10 16.1C8.35 16.1 7.1 14.9 7.1 13.3C7.1 11.6 9 10.6 ${x} ${y}`
    + 'c.15-.25.42-.28.65-.08C11.95 10.09 12.9 11.7 12.9 13.3C12.9 14.9 11.65 16.1 10 16.1Z';
}
