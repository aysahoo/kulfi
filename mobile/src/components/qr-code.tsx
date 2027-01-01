import createQr from 'qrcode-generator';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

type Props = { value: string; color: string; backgroundColor: string };

const quietZone = 4;
const finderSize = 7;

export function QrCode({ value, color, backgroundColor }: Props) {
  const [width, setWidth] = useState(0);
  const { count, finders, dots } = useMemo(() => {
    // Level L keeps the grid smallest. It recovers less damage, but this code is shown on a clean screen, not printed.
    const qr = createQr(0, 'L');
    qr.addData(value);
    qr.make();

    const count = qr.getModuleCount();
    const farEdge = count - finderSize;
    const finders = [{ row: 0, col: 0 }, { row: 0, col: farEdge }, { row: farEdge, col: 0 }];
    const dots: { row: number; col: number }[] = [];
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        const inFinder = (row < finderSize && (col < finderSize || col >= farEdge)) ||
          (row >= farEdge && col < finderSize);
        if (!inFinder && qr.isDark(row, col)) dots.push({ row, col });
      }
    }
    return { count, finders, dots };
  }, [value]);

  const moduleSize = width / (count + quietZone * 2);
  // Dots smaller than their cell leave air between neighbours; scanners read the cell centre.
  const dotSize = moduleSize * 0.78;
  const dotInset = (moduleSize - dotSize) / 2;
  const dotStyle = {
    width: dotSize,
    height: dotSize,
    borderRadius: dotSize / 2,
    backgroundColor: color,
  };

  return (
    <View
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={[styles.grid, { backgroundColor }]}>
      {width > 0 && dots.map(({ row, col }) => (
        <View
          key={`${row}:${col}`}
          style={[styles.module, dotStyle, {
            left: (col + quietZone) * moduleSize + dotInset,
            top: (row + quietZone) * moduleSize + dotInset,
          }]}
        />
      ))}
      {width > 0 && finders.map(({ row, col }) => (
        <View
          key={`${row}:${col}`}
          style={[styles.module, styles.finder, {
            left: (col + quietZone) * moduleSize,
            top: (row + quietZone) * moduleSize,
            width: finderSize * moduleSize,
            height: finderSize * moduleSize,
            borderRadius: 1.4 * moduleSize,
            backgroundColor: color,
          }]}>
          <View style={[styles.finder, {
            width: 5 * moduleSize,
            height: 5 * moduleSize,
            borderRadius: moduleSize,
            backgroundColor,
          }]}>
            <View style={{
              width: 3 * moduleSize,
              height: 3 * moduleSize,
              borderRadius: 0.75 * moduleSize,
              backgroundColor: color,
            }} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { width: '100%', aspectRatio: 1 },
  module: { position: 'absolute' },
  finder: { alignItems: 'center', justifyContent: 'center' },
});
