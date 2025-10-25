import React from 'react';
import { View, StyleSheet, ViewStyle, ViewProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { spacing, borderRadius, shadows } from '@constants/theme';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  elevation?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  pressable?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

export const Card: React.FC<CardProps> = ({
  children,
  elevation = 'md',
  pressable = false,
  onPress,
  style,
  ...props
}) => {
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  const handlePressIn = () => {
    if (!pressable) return;
    scale.value = withSpring(0.98, { stiffness: 240, damping: 18 });
    translateY.value = withTiming(-2, { duration: 220 });
  };

  const handlePressOut = () => {
    if (!pressable) return;
    scale.value = withSpring(1, { stiffness: 240, damping: 18 });
    translateY.value = withTiming(0, { duration: 260 });
  };

  const Component = pressable ? Animated.View : View;

  return (
    <Component
      style={[
        styles.card,
        elevation !== 'none' && shadows[elevation],
        animatedStyle,
        style,
      ]}
      onTouchStart={pressable ? handlePressIn : undefined}
      onTouchEnd={pressable ? handlePressOut : undefined}
      accessibilityRole={pressable ? 'button' : undefined}
      {...props}
    >
      {children}
    </Component>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
});
