import Animated, { useAnimatedProps } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { iconTokens } from '@/components/icons';
import { copyPath } from '@/components/icons/copy-path';
import { useIconMorph } from '@/components/icons/motion';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export function CopyFeedbackIcon({ copied, color, size = 26 }: { copied: boolean; color: string; size?: number }) {
  const progress = useIconMorph(copied);
  const animatedProps = useAnimatedProps(() => ({ d: copyPath(progress.get()) }));

  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${iconTokens.canvas} ${iconTokens.canvas}`}
      pointerEvents="none"
      accessible={false}>
      <AnimatedPath
        animatedProps={animatedProps}
        fill="none"
        stroke={color}
        strokeWidth={iconTokens.strokeWidth}
        strokeLinecap={iconTokens.cap}
        strokeLinejoin={iconTokens.join}
      />
    </Svg>
  );
}
