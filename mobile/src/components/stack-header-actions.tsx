import { router, type NativeStackHeaderItemProps } from 'expo-router';
import type { ReactElement } from 'react';
import { Platform } from 'react-native';

import { IconButton } from '@/components/icons/icon-button';

function plainItems(element: ReactElement | null) {
  return element ? [{ type: 'custom' as const, element, hidesSharedBackground: true }] : [];
}

export function stackBackAction(color: string, visible = true) {
  const render = ({ canGoBack }: NativeStackHeaderItemProps) => visible && canGoBack ? (
    <IconButton name="back" label="Back" color={color} onPress={() => router.back()} />
  ) : null;

  return {
    headerBackVisible: false,
    ...(Platform.OS === 'ios'
      ? { unstable_headerLeftItems: (props: NativeStackHeaderItemProps) => plainItems(render(props)) }
      : { headerLeft: render }),
  };
}
