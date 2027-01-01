import { Easing, FadeIn, FadeInDown, FadeOut, ReduceMotion } from 'react-native-reanimated';

const easeOut = Easing.out(Easing.cubic);

function rise(distance: number, duration: number) {
  return FadeInDown.withInitialValues({ opacity: 0, transform: [{ translateY: distance }] })
    .duration(duration).easing(easeOut).reduceMotion(ReduceMotion.System);
}

export const headingIn = rise(6, 200);
export const contentIn = rise(8, 240);
export const feedbackIn = rise(3, 150);
export const fadeIn = FadeIn.duration(160).reduceMotion(ReduceMotion.System);
export const fadeOut = FadeOut.duration(120).reduceMotion(ReduceMotion.System);
