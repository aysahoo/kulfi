import { Platform, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { iconTokens } from './icon-tokens';
import { type IconName, iconShapes } from './shapes';

export type IconProps = {
  name: IconName;
  size?: number;
  color: string;
  variant?: 'outline' | 'filled';
  strokeWidth?: number;
  opacity?: number;
  style?: StyleProp<ViewStyle>;
};

export function Icon({
  name, color, size = iconTokens.standardSize, variant = 'outline',
  strokeWidth = iconTokens.strokeWidth, opacity = 1, style,
}: IconProps) {
  const shape: { outline: string; filled?: string; dots?: string } = iconShapes[name];
  const filled = variant === 'filled' ? shape.filled : undefined;

  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${iconTokens.canvas} ${iconTokens.canvas}`}
      opacity={opacity}
      style={style}
      pointerEvents="none"
      {...(Platform.OS === 'web'
        ? { 'aria-hidden': true }
        : { accessible: false, importantForAccessibility: 'no' as const })}>
      {filled ? (
        <Path d={filled} fill={color} fillRule="evenodd" />
      ) : (
        <>
          {!!shape.outline && (
            <Path
              d={shape.outline}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              strokeLinecap={iconTokens.cap}
              strokeLinejoin={iconTokens.join}
            />
          )}
          {!!shape.dots && <Path d={shape.dots} fill={color} />}
        </>
      )}
    </Svg>
  );
}
