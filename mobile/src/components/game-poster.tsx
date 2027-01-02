import { useId } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop, Text } from 'react-native-svg';

import { iconShapes } from '@/components/icons/shapes';
import { ThemedText } from '@/components/themed-text';
import { clues } from '@/constants/relay';
import { Colors } from '@/constants/theme';
import { score } from '@/lib/relay/engine';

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

// A fixed example keeps today's answers private.
const relayWord = 'MAGIC';
const relayMarks = score(relayWord, 'MANGO');
const arc = [[38, 130, -24], [92, 98, -12], [152, 85, 0], [212, 98, 12], [266, 130, 24]];

function RelayArt() {
  return (
    <View pointerEvents="none" style={styles.art}>
      <Svg width="100%" height="100%" viewBox="0 0 304 229" aria-hidden>
        <Path d="M52 189Q123 137 209 173Q138 117 52 189" fill="#F9CEFF" />
        <Path d="M94 191Q149 158 205 182Q153 148 94 191" fill="#FFED99" />
        {[[48, 56, 0.8], [234, 40, 0.55], [269, 69, 0.85], [216, 179, 1.4]].map(([x, y, scale]) => (
          <Path key={x} transform={`translate(${x} ${y}) scale(${scale})`}
            d="M0 -17Q2 -3 16 0Q2 3 0 17Q-2 3 -16 0Q-2 -3 0 -17"
            fill={scale > 1 ? Colors.gold : Colors.background} />
        ))}
        {arc.map(([x, y, angle], i) => {
          const clue = clues[relayMarks[i]];
          return (
            <G key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
              <Rect x="-27" y="-17" width="54" height="54" rx="13" fill="#7939B5" />
              <Rect x="-27" y="-20" width="54" height="54" rx="13" fill={clue.edge} />
              <Rect x="-27" y="-27" width="54" height="54" rx="13" fill={clue.color} />
              <Rect x="-18" y="-22" width="21" height="4" rx="2" fill="white" opacity="0.8" />
              <Text x="0" y="14" textAnchor="middle" fontSize="37" fontWeight="900" fill={clue.ink}>
                {relayWord[i]}
              </Text>
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

function BoxesArt() {
  return (
    <View pointerEvents="none" style={styles.art}>
      <Svg width="100%" height="100%" viewBox="0 0 304 229" aria-hidden>
        <Path d="M127 44l-9-14m31 9 1-19m20 19 8-14" stroke="#FFF8CE" strokeWidth="7" strokeLinecap="round" />
        <G transform="translate(44 60) rotate(-10 108 54)">
          <Rect y="9" width="216" height="108" rx="12" fill="#AF391D" opacity="0.55" />
          <Rect width="108" height="108" rx="9" fill={Colors.primaryTint} stroke={Colors.primary} strokeWidth="12" />
          <Rect x="108" width="108" height="108" rx="9" fill={Colors.backgroundSelected} stroke={Colors.sky} strokeWidth="12" />
          <Path d={iconShapes.heart.filled} transform="translate(15 15) scale(3.9)" fill={Colors.primary} />
          <Path d={iconShapes.star.filled} transform="translate(122 14) scale(4)" fill={Colors.blueEdge} />
          {[0, 108, 216].map(x => [0, 108].map(y => (
            <G key={x + '-' + y} transform={`translate(${x} ${y})`}>
              <Circle cy="4" r="15" fill="#75361F" opacity="0.45" />
              <Circle r="15" fill="white" />
              <Circle r="10" fill={Colors.text} />
            </G>
          )))}
        </G>
      </Svg>
    </View>
  );
}

function FourArt() {
  return (
    <View pointerEvents="none" style={styles.art}>
      <Svg width="100%" height="100%" viewBox="0 0 304 229" aria-hidden>
        <Path d="M24 59q2 14 14 15-12 2-14 15-2-13-14-15 12-1 14-15M278 126q2 17 16 19-14 2-16 19-2-17-16-19 14-2 16-19" fill="white" />
        <G transform="rotate(-9 152 112)">
          <Rect x="49" y="50" width="206" height="156" rx="23" fill="#9F5700" opacity="0.6" />
          <Rect x="49" y="41" width="206" height="156" rx="23" fill="#102435" />
          <Rect x="49" y="34" width="206" height="156" rx="23" fill={Colors.text} />
          {['.b..', 'hhhh', 'bbhb'].join('').split('').map((piece, index) => {
            const heart = piece === 'h';
            return (
              <G key={index} transform={`translate(${80 + index % 4 * 48} ${64 + Math.floor(index / 4) * 48})`}>
                <Circle r="21" fill={heart ? Colors.gold : '#112434'} />
                {piece === '.' ? <Circle cy="2" r="18" fill="#FFF5C1" /> : (
                  <>
                    <Circle cy="2" r="18" fill={heart ? Colors.buttonEdge : Colors.accent} />
                    <Circle cy="-2" r="18" fill={heart ? Colors.primary : Colors.sky} />
                    <Path d={heart ? iconShapes.heart.filled : iconShapes.star.filled}
                      transform="translate(-13 -15) scale(1.3)" fill="white" />
                  </>
                )}
              </G>
            );
          })}
        </G>
      </Svg>
    </View>
  );
}

const posters = {
  four: { Art: FourArt, shade: '#A65B00', edge: '#743600', base: Colors.gold, outer: '#FFDA43', inner: '#FFE983' },
  crossword: { Art: PuzzleArt, shade: '#004C9A', edge: '#00346B', base: Colors.sky, outer: '#43C3FF', inner: '#70D6FF' },
  relay: { Art: RelayArt, shade: '#51168D', edge: '#410978', base: Colors.secondary, outer: '#B775FF', inner: '#CA96FF' },
  boxes: { Art: BoxesArt, shade: '#AA3414', edge: '#82200E', base: '#FF882B', outer: '#FFAA38', inner: '#FFD15C' },
};

export function GamePoster({ title, kind }: { title: string; kind: keyof typeof posters }) {
  const { Art, shade, edge, base, outer, inner } = posters[kind];
  const { width } = useWindowDimensions();
  const gradient = `shade-${kind}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <View style={[styles.poster, { borderColor: edge, backgroundColor: base }]}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%" viewBox="18 -8 304 340" preserveAspectRatio="none" aria-hidden>
          <Defs>
            <LinearGradient id={gradient} x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0" stopColor={shade} stopOpacity="0" />
              <Stop offset="0.65" stopColor={shade} stopOpacity="0.94" />
              <Stop offset="1" stopColor={edge} />
            </LinearGradient>
          </Defs>
          <Circle cx="170" cy="145" r="158" fill={outer} />
          <Circle cx="170" cy="145" r="121" fill={inner} />
          <Rect x="18" y="132" width="304" height="200" fill={`url(#${gradient})`} />
        </Svg>
      </View>
      <Art />
      <ThemedText type="pageTitle" style={[styles.title, width < 350 && styles.compactTitle, { textShadowColor: edge }]}>
        {title === 'Crossword' ? 'Cross\u00adword' : title}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  poster: { flexGrow: 1, borderRadius: 20, overflow: 'hidden',
    borderBottomWidth: 5, paddingTop: 6 },
  art: { width: '100%', aspectRatio: artWidth / artHeight },
  compactTitle: { fontSize: 18 },
  title: { color: '#FFFFFF', fontSize: 20, lineHeight: 23, letterSpacing: -0.5,
    paddingHorizontal: 6, paddingTop: 4, paddingBottom: 14, textAlign: 'center',
    textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 1 },
});
