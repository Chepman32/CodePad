import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Canvas, Circle, Group, vec, useLoop } from '@shopify/react-native-skia';
import Animated, {
  useSharedValue,
  withSpring,
  withTiming,
  useAnimatedStyle,
  runOnJS,
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const opacity = useSharedValue(1);
  const scale = useSharedValue(0.5);

  useEffect(() => {
    // Animate logo
    scale.value = withSpring(1, { stiffness: 180, damping: 14 });

    // Wait 2 seconds then fade out
    setTimeout(() => {
      opacity.value = withTiming(0, { duration: 500 }, (finished) => {
        if (finished) {
          runOnJS(onFinish)();
        }
      });
    }, 2000);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Canvas style={styles.canvas}>
        <ParticleAnimation />
      </Canvas>
    </Animated.View>
  );
};

const ParticleAnimation: React.FC = () => {
  const progress = useLoop({ duration: 2000 });

  const particles = Array.from({ length: 50 }, (_, i) => {
    const angle = (i / 50) * Math.PI * 2;
    const radius = 100 + Math.random() * 50;
    return {
      x: width / 2 + Math.cos(angle) * radius,
      y: height / 2 + Math.sin(angle) * radius,
      size: 4 + Math.random() * 4,
      speed: 0.5 + Math.random() * 0.5,
    };
  });

  return (
    <Group>
      {/* Center logo circle */}
      <Circle
        cx={width / 2}
        cy={height / 2}
        r={60}
        color="#007AFF"
        opacity={0.8}
      />

      {/* Particles */}
      {particles.map((particle, index) => (
        <Circle
          key={index}
          cx={particle.x}
          cy={particle.y}
          r={particle.size}
          color="#007AFF"
          opacity={0.6 * (1 - progress.current * particle.speed)}
        />
      ))}
    </Group>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  canvas: {
    flex: 1,
    width,
    height,
  },
});
