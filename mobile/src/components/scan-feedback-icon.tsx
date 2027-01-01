import Animated, { useAnimatedProps } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { iconTokens } from '@/components/icons';
import { useIconMorph } from '@/components/icons/motion';
import { scanCorners, scanDetails } from '@/components/icons/scan-path';
import { qrTiles } from '@/components/icons/shapes';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export function ScanFeedbackIcon({ scanning, color, size }: { scanning: boolean; color: string; size: number }) {
  const progress = useIconMorph(scanning);
  const corners = useAnimatedProps(() => ({ d: scanCorners(progress.get()) }));
  const details = useAnimatedProps(() => ({
    d: scanDetails(progress.get()),
    strokeWidth: 2.3 * (1 - progress.get()),
  }));
  const tiles = useAnimatedProps(() => ({ d: qrTiles(progress.get()) }));
  const stroke = { stroke: color, fill: 'none', strokeLinecap: iconTokens.cap, strokeLinejoin: iconTokens.join };

  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" pointerEvents="none" accessible={false}>
      <AnimatedPath {...stroke} strokeWidth={2.3} animatedProps={corners} />
      <AnimatedPath {...stroke} animatedProps={details} />
      <AnimatedPath fill={color} animatedProps={tiles} />
    </Svg>
  );
}
