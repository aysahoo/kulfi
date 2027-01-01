import { BottomSheet, Group, Host, RNHostView } from '@expo/ui/swift-ui';
import { frame, preferredColorScheme, presentationBackground, presentationDragIndicator } from '@expo/ui/swift-ui/modifiers';
import { useState } from 'react';

import type { SettingsSheetPresentationProps } from '@/components/settings-sheet-presentation';
import { SheetColors } from '@/constants/theme';

const sheetModifiers = [
  frame({ maxWidth: Infinity }),
  preferredColorScheme('dark'),
  presentationBackground(SheetColors.background),
  presentationDragIndicator('visible'),
];

export function SettingsSheetPresentation({ children, onDismiss }: SettingsSheetPresentationProps) {
  const [isPresented, setIsPresented] = useState(true);

  return (
    <Host style={{ flex: 1 }} colorScheme="dark">
      <BottomSheet
        isPresented={isPresented}
        onIsPresentedChange={setIsPresented}
        onDismiss={onDismiss}
        fitToContents>
        <Group modifiers={sheetModifiers}>
          <RNHostView matchContents={{ vertical: true }}>
            {children(() => setIsPresented(false))}
          </RNHostView>
        </Group>
      </BottomSheet>
    </Host>
  );
}
