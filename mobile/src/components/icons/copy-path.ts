const copyPoints = [
  3, 12, 3, 5.5, 3, 3, 5.5, 3, 12, 3,
  9, 6.5, 14.5, 6.5, 17, 6.5, 17, 9, 17, 14.5, 17, 17, 14.5, 17,
  9, 17, 6.5, 17, 6.5, 14.5, 6.5, 9, 6.5, 6.5, 9, 6.5,
];
const checkPoints = [
  8, 14.5, 8, 14.5, 8, 14.5, 8, 14.5, 16, 6,
  4, 10.5, 6, 12.5, 7, 13.5, 8, 14.5, 8, 14.5, 8, 14.5, 8, 14.5,
  6, 12.5, 5, 11.5, 4, 10.5, 4, 10.5, 4, 10.5, 4, 10.5,
];

export function copyPath(progress: number) {
  'worklet';
  const point = (i: number) => {
    const x = copyPoints[i] + (checkPoints[i] - copyPoints[i]) * progress;
    const y = copyPoints[i + 1] + (checkPoints[i + 1] - copyPoints[i + 1]) * progress;
    return `${x.toFixed(3)} ${y.toFixed(3)}`;
  };

  return `M${point(0)}L${point(2)}Q${point(4)} ${point(6)}L${point(8)}
    M${point(10)}L${point(12)}Q${point(14)} ${point(16)}L${point(18)}Q${point(20)} ${point(22)}
    L${point(24)}Q${point(26)} ${point(28)}L${point(30)}Q${point(32)} ${point(34)}Z`;
}
