import type { ReactNode } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { contentIn, fadeIn, headingIn } from '@/components/onboarding-motion';

import { IconButton } from '@/components/icons/icon-button';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { themed, useTheme } from '@/hooks/use-theme';

const setupSteps = [1, 2, 3, 4] as const;

export function OnboardingLayout({
  title, description, step, onBack, backDisabled, close, help, centerBody, children, actions,
}: {
  title: string;
  description: string;
  step?: (typeof setupSteps)[number];
  onBack?: () => void;
  backDisabled?: boolean;
  close?: boolean;
  help?: string;
  centerBody?: boolean;
  children?: ReactNode;
  actions: ReactNode;
}) {
  const colors = useTheme();
  const styles = useStyles();
  const reduced = useReducedMotion();
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        {onBack && (
          <IconButton
            name={close ? 'close' : 'back'}
            label={close ? 'Close setup' : 'Back'}
            color={colors.iconMuted}
            onPress={onBack}
            disabled={backDisabled}
          />
        )}
        {help && (
          <View style={styles.help}>
            <IconButton
              name="help"
              label="Help with this step"
              color={colors.iconMuted}
              onPress={() => {
                if (Platform.OS === 'web') window.alert(help);
                else Alert.alert(title, help);
              }}
            />
          </View>
        )}
        {step !== undefined && (
          <View style={styles.progressPosition} pointerEvents="none">
            <View accessible accessibilityLabel={`Step ${step} of ${setupSteps.length}`} style={styles.progress}>
              {setupSteps.map((index) => (
                <Animated.View
                  key={index}
                  style={[styles.segment, index === step && styles.currentSegment, {
                    transitionProperty: ['width', 'backgroundColor'],
                    transitionDuration: reduced ? 0 : 200,
                  }]}
                />
              ))}
            </View>
          </View>
        )}
      </View>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
          <Animated.View key={title} entering={headingIn} style={styles.heading}>
            <ThemedText accessibilityRole="header" type="title" style={styles.title}>{title}</ThemedText>
            <ThemedText style={styles.description}>{description}</ThemedText>
          </Animated.View>
          <Animated.View key={step ?? 'signin'} entering={contentIn} style={[styles.body, centerBody && styles.centerBody]}>
            {children}
          </Animated.View>
          <Animated.View entering={fadeIn} style={styles.actions}>{actions}</Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function OnboardingButton({ label, onPress, disabled, busy, secondary = false }: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
  secondary?: boolean;
}) {
  const colors = useTheme();
  const styles = useStyles();
  const reduced = useReducedMotion();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy, disabled: !!(disabled || busy) }}
      disabled={disabled || busy}
      onPress={onPress}>
      {({ pressed }) => (
        <Animated.View style={[
          styles.button, secondary ? styles.secondary : styles.primary,
          !secondary && (disabled || busy) && styles.disabledPrimary,
          {
            opacity: pressed ? 0.82 : secondary && (disabled || busy) ? 0.45 : 1,
            transform: [{ scale: pressed ? 0.982 : 1 }],
            transitionProperty: ['opacity', 'transform', 'backgroundColor'],
            transitionDuration: reduced ? 0 : pressed ? 90 : 170,
          },
        ]}>
          <Animated.View key={label} entering={fadeIn}>
            <ThemedText type="button" themeColor={secondary || busy || disabled ? 'textSecondary' : 'onButton'} style={styles.buttonText}>
              {label}
            </ThemedText>
          </Animated.View>
          {busy && (
            <Animated.View entering={fadeIn} style={styles.spinner}>
              <ActivityIndicator color={colors.textSecondary} />
            </Animated.View>
          )}
        </Animated.View>
      )}
    </Pressable>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  header: { width: '100%', maxWidth: 460, alignSelf: 'center', height: 54, justifyContent: 'center', paddingHorizontal: Spacing.three },
  help: { position: 'absolute', right: Spacing.three },
  progressPosition: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  segment: { width: 16, height: 2.5, borderRadius: 2, backgroundColor: colors.border },
  currentSegment: { width: 32, backgroundColor: colors.primary },
  content: {
    flexGrow: 1, alignSelf: 'center', width: '100%', maxWidth: 460,
    paddingHorizontal: 39, paddingTop: 34, paddingBottom: Spacing.two,
  },
  heading: { gap: 10, paddingHorizontal: Spacing.two },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700' },
  description: { fontSize: 16, lineHeight: 22, color: colors.textSecondary },
  body: { marginTop: Spacing.three, paddingHorizontal: Spacing.two, gap: Spacing.two },
  centerBody: { flexGrow: 1, justifyContent: 'center' },
  actions: { marginTop: 'auto', paddingTop: Spacing.four, gap: Spacing.two },
  button: { minHeight: 48, borderRadius: 999, paddingHorizontal: Spacing.three, paddingVertical: 10, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: colors.button },
  secondary: { minHeight: 44, backgroundColor: 'transparent' },
  buttonText: { textAlign: 'center', fontWeight: '600' },
  disabledPrimary: { backgroundColor: colors.border },
  spinner: { position: 'absolute', right: Spacing.three },
}));
