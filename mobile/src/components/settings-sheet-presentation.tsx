import type { ReactElement } from 'react';

export type SettingsSheetPresentationProps = {
  onDismiss: () => void;
  children: (dismiss: () => void) => ReactElement;
};

export function SettingsSheetPresentation({ children, onDismiss }: SettingsSheetPresentationProps) {
  return children(onDismiss);
}
