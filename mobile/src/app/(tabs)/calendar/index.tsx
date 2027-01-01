import { useLocalSearchParams, useScrollToTop } from 'expo-router';
import { useBottomTabBarHeight } from 'expo-router/js-tabs';
import { type ComponentRef, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons';
import { IconButton } from '@/components/icons/icon-button';
import { ProfileButton } from '@/components/profile-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { addMonths, formatEntryDate, formatMonth, isISODate, monthGrid, todayISO, WEEKDAYS } from '@/lib/format';
import { questionFor } from '@/lib/games';
import { useLibrary } from '@/hooks/use-library';

export default function CalendarScreen() {
  const { date, occasionJump } = useLocalSearchParams<{ date?: string; occasionJump?: string }>();
  const isDate = isISODate(date);
  return <Calendar key={isDate ? date + ':' + occasionJump : 'calendar'} initialDay={isDate ? date : todayISO()} />;
}

function Calendar({ initialDay }: { initialDay: string }) {
  const theme = useTheme();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);
  const tabBarHeight = useBottomTabBarHeight();
  const today = todayISO();
  const [month, setMonth] = useState(initialDay.slice(0, 7));
  const [selected, setSelected] = useState<string | null>(initialDay);

  const { saved, toggle } = useLibrary();
  const grid = useMemo(() => monthGrid(month), [month]);
  const question = selected && questionFor(selected);
  const changeMonth = (delta: number) => {
    setMonth((m) => addMonths(m, delta));
    setSelected(null);
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        ref={scrollRef}
        contentInsetAdjustmentBehavior="never"
        scrollIndicatorInsets={{ bottom: tabBarHeight }}
        contentContainerStyle={[styles.content, { paddingBottom: Spacing.four + tabBarHeight }]}>
        <View style={styles.pageActions}>
          <ProfileButton />
          <IconButton name="calendar" label="Go to today" color={theme.text} onPress={() => {
            const date = todayISO();
            setMonth(date.slice(0, 7));
            setSelected(date);
            scrollRef.current?.scrollTo({ y: 0 });
          }} />
        </View>
        <ThemedView type="backgroundElement" style={styles.monthCard}>
          <View style={styles.monthHeader}>
            <ThemedText accessibilityRole="header" style={styles.monthTitle}>
              {formatMonth(month)}
            </ThemedText>
            <View style={styles.row}>
              <Pressable accessibilityRole="button" accessibilityLabel="Previous month" onPress={() => changeMonth(-1)} style={styles.navButton}>
                <Icon name="back" size={25} color={theme.text} />
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Next month" onPress={() => changeMonth(1)} style={styles.navButton}>
                <Icon name="chevron" size={25} color={theme.text} />
              </Pressable>
            </View>
          </View>

          <View style={styles.row} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {WEEKDAYS.map((w, i) => (
              <ThemedText key={i} type="small" themeColor="textSecondary" style={styles.weekday}>
                {w}
              </ThemedText>
            ))}
          </View>

          <View style={styles.grid}>
            {grid.map((cell) => {
              if (!cell.inMonth) return <View key={cell.date} style={styles.slot} />;

              const hasOccasion = saved.includes(questionFor(cell.date));
              const isSelected = cell.date === selected;
              const isToday = cell.date === today;
              const dateLabel = formatEntryDate(cell.date);
              return (
                <Pressable
                  key={cell.date}
                  style={styles.slot}
                  onPress={() => setSelected(cell.date)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`${isToday ? 'Today, ' : ''}${dateLabel}${hasOccasion ? ', saved question' : ''}`}>
                  {({ pressed }) => {
                    return (
                      <View style={styles.tileFrame}>
                        <View style={[styles.tile, (pressed || isSelected) && { backgroundColor: theme.backgroundSelected }]}>
                          <ThemedText type={isToday ? 'smallBold' : 'small'} themeColor={isToday ? 'accent' : 'text'}>
                            {cell.day}
                          </ThemedText>
                          {hasOccasion && (
                            <View pointerEvents="none" style={[styles.occasionBadge, { backgroundColor: theme.background }]}>
                              <Icon name="heart" variant="filled"
                                size={10} color={theme.accent} />
                            </View>
                          )}
                          {isSelected && (
                            <View
                              pointerEvents="none"
                              style={[styles.selectionOutline, { borderColor: theme.accent }]}
                            />
                          )}
                        </View>
                      </View>
                    );
                  }}
                </Pressable>
              );
            })}
          </View>
        </ThemedView>

        {selected && question && (
          <View style={styles.section}>
            <View style={styles.selectedDayHeader}>
              <ThemedText style={styles.dateTitle}>{formatEntryDate(selected)}</ThemedText>
              <IconButton name="bookmark" label={saved.includes(question) ? 'Unsave question' : 'Save question'}
                variant={saved.includes(question) ? 'filled' : 'outline'} color={theme.accent}
                onPress={() => toggle('saved', question)} />
            </View>
            <ThemedText type="pageTitle">{question}</ThemedText>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  occasionBadge: { position: 'absolute', bottom: 4, left: 4, width: 16, height: 16, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center' },
  content: {
    padding: Spacing.three,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  pageActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.two },
  monthCard: { marginTop: Spacing.three, borderRadius: 22, padding: Spacing.two },
  monthHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one, paddingLeft: Spacing.two },
  monthTitle: { flex: 1, fontSize: 20, lineHeight: 26, fontWeight: 700 },
  navButton: { width: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row' },
  weekday: { width: `${100 / 7}%`, textAlign: 'center', marginBottom: Spacing.one },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  slot: { width: `${100 / 7}%`, minHeight: 44, padding: 3, justifyContent: 'center' },
  tileFrame: { width: '100%', aspectRatio: 1 },
  tile: {
    ...StyleSheet.absoluteFill,
    borderRadius: 9,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectionOutline: { ...StyleSheet.absoluteFill, borderRadius: 9, borderWidth: 3 },
  dayNumber: { fontVariant: ['tabular-nums'] },
  section: { marginTop: Spacing.four, gap: Spacing.three },
  selectedDayHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.two },
  dateTitle: { flexShrink: 1, fontSize: 17, fontWeight: 700 },
});
