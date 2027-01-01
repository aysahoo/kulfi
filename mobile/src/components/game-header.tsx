import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons';
import { RaisedButton } from '@/components/raised-button';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type Props = { title: string; onBack: () => void; children?: ReactNode };

export function GameHeader({ title, onBack, children }: Props) {
  const colors = useTheme();
  return (
    <View style={styles.header}>
      <RaisedButton compact secondary label="Back" onPress={onBack}>
        <Icon name="back" color={colors.accent} strokeWidth={2.4} />
      </RaisedButton>
      <ThemedText type="pageTitle" accessibilityRole="header" style={styles.title}>{title}</ThemedText>
      <View style={styles.action}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%', maxWidth: 520, alignSelf: 'center', minHeight: 48, paddingHorizontal: 16, marginTop: 4,
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  title: { flex: 1, textAlign: 'center' },
  action: { width: 46, alignItems: 'center' },
});
