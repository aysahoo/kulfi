import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop, Text } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';

// Include the rotated board, tile shadows and outer sparkles in the frame.
const artWidth = 304;
const artHeight = 229;

function PuzzleArt() {
  return (
    <View pointerEvents="none" style={styles.art}>
      <Svg width="100%" height="100%" viewBox={`18 -8 ${artWidth} ${artHeight}`} preserveAspectRatio="xMidYMid meet" aria-hidden>
        {[ [44, 51, 1], [276, 95, 1.2], [73, 118, 0.55], [297, 42, 0.6] ].map(([x,y,s]) => (
          <Path key={x} transform={`translate(${x} ${y}) scale(${s})`}
            d="M0 -14Q2 -2 13 0Q2 2 0 14Q-2 2 -13 0Q-2 -2 0 -14" fill="white" />
        ))}
        <G transform="translate(82 17) rotate(-10 88 88)">
          {['..#..', '.L.#.', 'LOVE.', '#V.#.', '.E...'].map((line, row) =>
            Array.from(line, (letter, col) => {
              const active = row === 2 && col === 1;
              const fill = letter === '#' ? Colors.accent : active ? Colors.gold : row === 2 ? Colors.successTint : '#FFF';
              return (
                <G key={row * 5 + col} transform={`translate(${col * 36} ${row * 36})`}>
                  <Rect y="3" width="32" height="32" rx="7" fill={Colors.blueEdge} />
                  <Rect width="32" height="32" rx="7" fill={fill} />
                  {letter !== '.' && letter !== '#' && (
                    <Text x="16" y="24" textAnchor="middle" fontSize="22" fontWeight="900"
                      fill={row === 2 ? Colors.success : Colors.accent}>{letter}</Text>
                  )}
                </G>
              );
            }))}
        </G>
      </Svg>
    </View>
  );
}

function RelayArt() {
  return (
    <View pointerEvents="none" style={styles.art}>
      <Svg width="100%" height="100%" viewBox="0 0 304 229" aria-hidden>
        <Path d="M35 74Q76 6 165 40T265 132Q233 218 84 192" fill="none"
          stroke="#FFDBFF" strokeWidth="6" strokeDasharray="8 15" strokeLinecap="round" />
        {[['P', 31, 90, -13], ['A', 87, 46, -6], ['S', 151, 57, 8], ['S', 211, 105, 14]].map(([letter,x,y,angle]) => (
          <G key={x} transform={`translate(${x} ${y}) rotate(${angle} 31 36)`}>
            <Rect y="7" width="62" height="72" rx="14" fill="#6632A8" />
            <Rect width="62" height="72" rx="14" fill={letter === 'A' ? Colors.gold : Colors.background} />
            <Text x="31" y="53" fontSize="47" fontWeight="900" textAnchor="middle" fill="#56258E">{letter}</Text>
          </G>
        ))}
        <Path d="M101 162H186M166 143L186 162L166 181" stroke="white" strokeWidth="12"
          strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Svg>
    </View>
  );
}

export function GamePoster({ title, relay }: { title: string; relay: boolean }) {
  const shade = relay ? '#51168D' : '#004C9A';
  const edge = relay ? '#410978' : '#00346B';
  return (
    <View style={[styles.poster, { borderColor: edge, backgroundColor: relay ? '#A459F7' : Colors.sky }]}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%" viewBox="18 -8 304 340" preserveAspectRatio="none" aria-hidden>
          <Defs>
            <LinearGradient id={relay ? "relayShade" : "shade"} x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0" stopColor={shade} stopOpacity="0" />
              <Stop offset="0.65" stopColor={shade} stopOpacity="0.94" />
              <Stop offset="1" stopColor={edge} />
            </LinearGradient>
          </Defs>
          <Circle cx="170" cy="145" r="158" fill={relay ? '#B775FF' : '#43C3FF'} />
          <Circle cx="170" cy="145" r="121" fill={relay ? '#CA96FF' : '#70D6FF'} />
          <Rect x="18" y="132" width="304" height="200" fill={relay ? 'url(#relayShade)' : 'url(#shade)'} />
        </Svg>
      </View>
      {relay ? <RelayArt /> : <PuzzleArt />}
      <ThemedText type="pageTitle" style={[styles.title, { textShadowColor: edge }]}>{title}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  poster: { flexGrow: 1, borderRadius: 20, overflow: 'hidden',
    borderBottomWidth: 5, paddingTop: 6 },
  art: { width: '100%', aspectRatio: artWidth / artHeight },
  title: { color: '#FFFFFF', fontSize: 20, lineHeight: 23, letterSpacing: -0.5,
    paddingHorizontal: 10, paddingTop: 4, paddingBottom: 14, textAlign: 'center',
    textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 1 },
});
