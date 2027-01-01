import { router } from 'expo-router';
import { useState } from 'react';

import { EditorSheet } from '@/components/editor-sheet';
import { JournalTextInput } from '@/components/journal-text-input';
import { ThemedText } from '@/components/themed-text';
import { SheetColors, Spacing } from '@/constants/theme';
import { useLibrary } from '@/hooks/use-library';

export default function NewQuestion() {
  const [text, setText] = useState('');
  const { custom, toggle } = useLibrary();
  const question = text.trim();
  const duplicate = custom.includes(question);
  return (
    <EditorSheet compact title="New question" onClose={() => router.back()}
      onSave={!question || duplicate ? undefined : () => {
        toggle('custom', question);
        router.dismissTo('/collections');
      }}>
      <JournalTextInput autoFocus multiline maxLength={240} value={text} onChangeText={setText}
        accessibilityLabel="Question" placeholder="What would you love to ask?" placeholderTextColor={SheetColors.textSecondary}
        style={{ color: SheetColors.text, fontSize: 18, padding: Spacing.three, minHeight: 120,
          backgroundColor: SheetColors.backgroundElement, borderRadius: 16, textAlignVertical: 'top' }} />
      <ThemedText style={{ color: SheetColors.textSecondary }} type="small">
        {duplicate ? 'Already in Our questions.' : 'This will appear in Our questions.'}
      </ThemedText>
    </EditorSheet>
  );
}
