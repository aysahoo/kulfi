import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GameHeader } from '@/components/game-header';
import { RaisedButton } from '@/components/raised-button';
import { ThemedText, useRoundedFont } from '@/components/themed-text';
import { coupleStorage } from '@/hooks/use-couple';
import { themed, useAppearanceScheme, useTheme } from '@/hooks/use-theme';
import { daysTogether } from '@/lib/couple';
import { todayISO } from '@/lib/format';

function back() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function CoupleDetails() {
  const styles = useStyles();
  const colors = useTheme();
  const font = useRoundedFont(700);
  const scheme = useAppearanceScheme();
  const [values, setValues] = useState(() => coupleStorage.load() ?? { first: '', second: '', anniversary: '' });
  const [focused, setFocused] = useState('');
  const [error, setError] = useState('');

  function save() {
    const anniversary = values.anniversary.trim();
    if (anniversary && daysTogether(anniversary, todayISO()) === null) {
      setError('Enter a valid date up to today in YYYY-MM-DD format.');
      return;
    }
    if (!coupleStorage.save({ first: values.first.trim(), second: values.second.trim(), anniversary })) {
      setError('Changes will last for this session only. Try saving again.');
      return;
    }
    back();
  }

  return (
    <SafeAreaView style={styles.fill}>
      <GameHeader title="Names & anniversary" onBack={back} />
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
          <ThemedText themeColor="textSecondary">These details stay on this device. Adding a name doesn’t link accounts. All fields are optional.</ThemedText>
          {([['first', 'Your name'], ['second', 'Partner’s name'], ['anniversary', 'Anniversary']] as const).map(([key, label]) => (
            <View key={key} style={styles.field}>
              <ThemedText type="button">{label}</ThemedText>
              <TextInput accessibilityLabel={label} value={values[key]} maxLength={key === 'anniversary' ? 10 : 24}
                keyboardAppearance={scheme} autoCorrect={false} autoCapitalize="words"
                placeholder={key === 'anniversary' ? 'YYYY-MM-DD' : undefined} placeholderTextColor={colors.textSecondary}
                onFocus={() => setFocused(key)} onBlur={() => setFocused('')}
                onChangeText={text => { setError(''); setValues(previous => ({ ...previous, [key]: text })); }}
                style={[styles.input, font, focused === key && styles.focus]} />
            </View>
          ))}
          {!!error && <ThemedText accessibilityRole="alert" themeColor="error">{error}</ThemedText>}
          <RaisedButton label="Save" onPress={save} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = themed(colors => StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  form: { width: '100%', maxWidth: 520, alignSelf: 'center', padding: 20, gap: 20 },
  field: { gap: 8 },
  input: { minHeight: 54, padding: 12, borderRadius: 16, borderWidth: 2, borderColor: colors.border,
    color: colors.text, fontSize: 17, backgroundColor: colors.backgroundElement },
  focus: { borderColor: colors.accent, backgroundColor: colors.backgroundSelected },
}));
