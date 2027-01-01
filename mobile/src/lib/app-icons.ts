import { requireOptionalNativeModule } from 'expo';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

export const appIcons = [
  { name: 'default', label: 'Lifted Pebble (Default)', image: require('@/assets/app-icons/lifted-pebble.png') },
  { name: 'JournalIconPink', label: 'Coral Pebble', image: require('@/assets/app-icons/coral-pebble.png') },
  { name: 'JournalIconBlue', label: 'Sky Pebble', image: require('@/assets/app-icons/sky-pebble.png') },
  { name: 'JournalIconPurple', label: 'Lilac Pebble', image: require('@/assets/app-icons/lilac-pebble.png') },
  { name: 'JournalIconTeal', label: 'Mint Pebble', image: require('@/assets/app-icons/mint-pebble.png') },
  { name: 'JournalIconGold', label: 'Butter Pebble', image: require('@/assets/app-icons/butter-pebble.png') },
] as const;
export type IconName = (typeof appIcons)[number]['name'];
type AppIconSelection = {
  name: IconName;
  scope: 'launcher' | 'splash';
};
type NativeAppIcon = {
  getIcon(): Promise<string | null>;
  setIcon(name: IconName): Promise<void>;
  canPinPhotoShortcut?(): Promise<boolean>;
  pinPhotoShortcut?(uri: string): Promise<'updated' | 'requested'>;
};

export const supportsAppIconPlatform = Platform.OS === 'ios' || Platform.OS === 'android';
export const appIcon = supportsAppIconPlatform
  ? requireOptionalNativeModule<NativeAppIcon>('JournalAppIcon')
  : null;

function splashIconFile() {
  return new File(Paths.document, 'splash-icon');
}

async function getAppIconSelection(): Promise<AppIconSelection> {
  const installed = await appIcon?.getIcon();
  if (installed) {
    const name = appIcons.find((icon) => icon.name === installed)?.name ?? appIcons[0].name;
    return { name, scope: 'launcher' };
  }

  let saved: string | undefined;
  if (supportsAppIconPlatform) {
    try {
      const file = splashIconFile();
      if (file.exists) saved = await file.text();
    } catch {
      // A missing or unreadable preference must not block launch.
    }
  }
  const name = appIcons.find((icon) => icon.name === saved)?.name ?? appIcons[0].name;
  return { name, scope: 'splash' };
}

export async function setAppIconSelection(name: IconName, scope: AppIconSelection['scope']): Promise<AppIconSelection> {
  if (scope === 'launcher') {
    if (!appIcon) throw new Error('App icon changes unavailable');
    await appIcon.setIcon(name);
  } else {
    const file = splashIconFile();
    if (!file.exists) file.create();
    await file.write(name);
  }
  return { name, scope };
}

export const appIconQueryOptions = {
  queryKey: ['app-icon'],
  queryFn: getAppIconSelection,
  networkMode: 'always',
} as const;

export function getAppIconImage(name: IconName) {
  return (appIcons.find((icon) => icon.name === name) ?? appIcons[0]).image;
}
