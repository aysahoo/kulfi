import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

export const pebbleImage = require('@/assets/images/splash-lifted-pebble.png') as number;

export const defaultSplash = {
  image: require('@/assets/app-icons/miliyo-cloud.png') as number,
  backgroundColor: '#000000',
  iconSize: 86,
};

export function SplashArtwork({
  image,
  backgroundColor,
  iconSize,
  onImageSettled,
}: {
  image?: number;
  backgroundColor: string;
  iconSize: number;
  onImageSettled?: () => void;
}) {
  return (
    <View style={[styles.canvas, { backgroundColor }]} pointerEvents="none">
      {image !== undefined && (
        <Image
          source={image}
          style={{ width: iconSize, height: iconSize, borderRadius: iconSize / 4 }}
          accessible={false}
          onDisplay={onImageSettled}
          onError={onImageSettled}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
