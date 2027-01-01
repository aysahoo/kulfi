import { router, type NativeStackHeaderItemProps } from 'expo-router';
import type { ReactElement } from 'react';
import { Platform } from 'react-native';

import { IconButton } from '@/components/icons/icon-button';
import { Colors } from '@/constants/theme';

function plainItems(element: ReactElement | null) {
  return element ? [{ type: 'custom' as const, element, hidesSharedBackground: true }] : [];
}

export function stackBackAction(visible = true) {
  const render = ({ canGoBack }: NativeStackHeaderItemProps) => visible && canGoBack ? (
    <IconButton name="back" label="Back" color={Colors.iconMuted} onPress={() => router.back()} />
  ) : null;

  return {
    headerBackVisible: false,
    ...(Platform.OS === 'ios'
      ? { unstable_headerLeftItems: (props: NativeStackHeaderItemProps) => plainItems(render(props)) }
      : { headerLeft: render }),
  };
}

export function stackRightAction(render: () => ReactElement | null) {
  return Platform.OS === 'ios'
    ? { unstable_headerRightItems: () => plainItems(render()) }
    : { headerRight: render };
}
