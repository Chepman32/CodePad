import React, { useEffect } from 'react';
import {
  Modal as RNModal,
  View,
  StyleSheet,
  Pressable,
  ModalProps as RNModalProps,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { spacing, borderRadius, shadows } from '@constants/theme';

interface ModalProps extends RNModalProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  animationType?: 'slide' | 'fade' | 'scale';
}

export const Modal: React.FC<ModalProps> = ({
  visible,
  onClose,
  children,
  animationType = 'scale',
  ...props
}) => {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);
  const translateY = useSharedValue(300);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 260, easing: Easing.out(Easing.cubic) });

      if (animationType === 'scale') {
        scale.value = withSpring(1, { stiffness: 240, damping: 18 });
      } else if (animationType === 'slide') {
        translateY.value = withSpring(0, { stiffness: 240, damping: 18 });
      }
    } else {
      opacity.value = withTiming(0, { duration: 220, easing: Easing.in(Easing.cubic) });
      scale.value = withTiming(0.8, { duration: 220 });
      translateY.value = withTiming(300, { duration: 220 });
    }
  }, [visible, animationType]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const contentStyle = useAnimatedStyle(() => {
    if (animationType === 'scale') {
      return {
        opacity: opacity.value,
        transform: [{ scale: scale.value }],
      };
    } else if (animationType === 'slide') {
      return {
        transform: [{ translateY: translateY.value }],
      };
    }
    return { opacity: opacity.value };
  });

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      {...props}
    >
      <View style={styles.container}>
        <Animated.View style={[styles.overlay, overlayStyle]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>
        <Animated.View style={[styles.content, contentStyle]}>
          {children}
        </Animated.View>
      </View>
    </RNModal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  content: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    maxWidth: '90%',
    ...shadows.lg,
  },
});
