import { useScrollToTop } from 'expo-router';
import { type ComponentRef, type ReactNode, useRef } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons';
import { RaisedButton } from '@/components/raised-button';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  title: string;
  artwork?: ReactNode;
  status?: ReactNode;
  children: ReactNode;
} & (
  | { action: 'close'; label: string; onPress: () => void }
  | { action?: never; label?: never; onPress?: never }
);

export function TabScreen({ title, artwork, status, action, label, onPress, children }: Props) {
  const colors = useTheme();
  const { height } = useWindowDimensions();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={tabStyles.fill}>
      <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled"
        contentContainerStyle={[tabStyles.list, height < 720 && tabStyles.compact]}>
        <View style={tabStyles.actions}>
          <View style={tabStyles.heading}>
            {artwork ?? <ThemedText accessibilityRole="header" style={tabStyles.title}>{title}</ThemedText>}
            {status}
          </View>
          {action && (
            <RaisedButton compact secondary label={label} onPress={onPress}>
              <Icon name={action} color={colors.accent} strokeWidth={2.4} />
            </RaisedButton>
          )}
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export const tabStyles = StyleSheet.create({
  fill: { flex: 1 },
  list: { width: '100%', maxWidth: 560, alignSelf: 'center', padding: 20, gap: 18 },
  compact: { gap: 10, paddingVertical: 12 },
  results: { marginTop: 6, rowGap: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  tile: { width: '50%', paddingHorizontal: 6 },
  actions: { flexDirection: 'row', gap: 16, alignItems: 'center', justifyContent: 'space-between' },
  heading: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  title: { flexShrink: 1, fontSize: 34, lineHeight: 40, fontWeight: '900', letterSpacing: -0.8 },
});
