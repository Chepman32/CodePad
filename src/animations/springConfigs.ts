import { withSpring, withTiming, Easing } from 'react-native-reanimated';

export const SPRING_CONFIGS = {
  gentle: {
    stiffness: 180,
    damping: 14,
  },
  medium: {
    stiffness: 240,
    damping: 18,
  },
  snappy: {
    stiffness: 320,
    damping: 22,
  },
};

export const TIMING_CONFIGS = {
  fast: {
    duration: 220,
    easing: Easing.out(Easing.cubic),
  },
  medium: {
    duration: 260,
    easing: Easing.out(Easing.cubic),
  },
  slow: {
    duration: 360,
    easing: Easing.out(Easing.cubic),
  },
};

export const createPressAnimation = (value: number, config = SPRING_CONFIGS.medium) => {
  'worklet';
  return withSpring(value, config);
};

export const createTimingAnimation = (value: number, config = TIMING_CONFIGS.medium) => {
  'worklet';
  return withTiming(value, config);
};
