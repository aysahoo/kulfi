import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { Icon } from '@/components/icons';
import { RaisedButton } from '@/components/raised-button';
import { ThemedText } from '@/components/themed-text';
import { themed, useTheme } from '@/hooks/use-theme';
import { formatTime } from '@/lib/crossword/daily';

type Props = {
  seconds: number;
  words: number;
  hints: number;
  streak: number;
  prompt: string;
  finish: () => void;
};

export function CrosswordCompletion({ seconds, words, hints, streak, prompt, finish }: Props) {
  const colors = useTheme();
  const styles = useStyles();
  return (
    <Animated.View entering={FadeInDown.duration(280)} style={styles.content}>
      <Animated.View entering={ZoomIn.duration(380)} style={styles.hearts}>
        <Icon name="heart" color={colors.heart} variant="filled" size={76} style={styles.left} />
        <Icon name="heart" color={colors.secondary} variant="filled" size={76} style={styles.right} />
      </Animated.View>
      <ThemedText type="subtitle" themeColor="berryText" accessibilityRole="header" style={styles.title}>You solved it together!</ThemedText>
      <ThemedText type="button" style={styles.streak}>{streak} day{streak === 1 ? '' : 's'} in a row</ThemedText>
      <View style={styles.stats}>
        {[[formatTime(seconds), 'Time'], [`${words}/${words}`, 'Words'], [hints, 'Hints']].map(([value, label]) => (
          <View key={label} style={styles.stat}>
            <ThemedText type="pageTitle" style={{ fontVariant: ['tabular-nums'] }}>{value}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">{label}</ThemedText>
          </View>
        ))}
      </View>
      <View style={styles.prompt}>
        <ThemedText type="smallBold" themeColor="textSecondary">For the two of you</ThemedText>
        <ThemedText type="pageTitle">{prompt}</ThemedText>
      </View>
      <ThemedText type="small" themeColor="textSecondary">New puzzle tomorrow</ThemedText>
      <RaisedButton label="Back to games" onPress={finish} />
    </Animated.View>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  content: { flexGrow: 1, padding: 20, alignItems: 'center', justifyContent: 'center', gap: 12 },
  hearts: { width: 118, height: 90 },
  left: { position: 'absolute', transform: [{ rotate: '-14deg' }] },
  right: { position: 'absolute', right: 0, top: 12, transform: [{ rotate: '14deg' }] },
  title: { textAlign: 'center' },
  streak: { color: colors.onGoldTint, backgroundColor: colors.goldTint, borderRadius: 14, paddingVertical: 6, paddingHorizontal: 14 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 8, gap: 8, alignSelf: 'stretch' },
  stat: { flexGrow: 1, minWidth: 80, paddingHorizontal: 6, borderRadius: 16, borderWidth: 2, borderColor: colors.border, paddingVertical: 12, alignItems: 'center', gap: 2 },
  prompt: { marginBottom: 12, backgroundColor: colors.primaryTint, alignSelf: 'stretch', padding: 20, borderRadius: 24, gap: 8 },
}));
