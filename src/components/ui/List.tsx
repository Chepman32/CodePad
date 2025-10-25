import React from 'react';
import {
  FlatList,
  FlatListProps,
  Pressable,
  Text,
  View,
  StyleSheet,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { spacing, typography, borderRadius } from '@constants/theme';

interface ListItem {
  id: string;
  title: string;
  subtitle?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onPress?: () => void;
}

interface ListProps<T extends ListItem> extends Omit<FlatListProps<T>, 'renderItem'> {
  items: T[];
  onItemPress?: (item: T) => void;
  renderItem?: (item: T) => React.ReactNode;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function ListItemComponent<T extends ListItem>({
  item,
  onPress,
}: {
  item: T;
  onPress?: () => void;
}) {
  const scale = useSharedValue(1);
  const backgroundColor = useSharedValue('#FFFFFF');

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    backgroundColor: backgroundColor.value,
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { stiffness: 240, damping: 18 });
    backgroundColor.value = '#F5F5F7';
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { stiffness: 240, damping: 18 });
    backgroundColor.value = '#FFFFFF';
  };

  return (
    <AnimatedPressable
      style={[styles.listItem, animatedStyle]}
      onPress={onPress || item.onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={item.title}
    >
      {item.leftIcon && <View style={styles.leftIcon}>{item.leftIcon}</View>}
      <View style={styles.content}>
        <Text style={styles.title}>{item.title}</Text>
        {item.subtitle && <Text style={styles.subtitle}>{item.subtitle}</Text>}
      </View>
      {item.rightIcon && <View style={styles.rightIcon}>{item.rightIcon}</View>}
    </AnimatedPressable>
  );
}

export function List<T extends ListItem>({
  items,
  onItemPress,
  renderItem,
  ...props
}: ListProps<T>) {
  const defaultRenderItem = ({ item }: { item: T }) => (
    <ListItemComponent
      item={item}
      onPress={onItemPress ? () => onItemPress(item) : undefined}
    />
  );

  return (
    <FlatList
      data={items}
      renderItem={renderItem ? ({ item }) => renderItem(item) : defaultRenderItem}
      keyExtractor={(item) => item.id}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: '#FFFFFF',
    minHeight: 60,
  },
  leftIcon: {
    marginRight: spacing.md,
  },
  content: {
    flex: 1,
  },
  title: {
    ...typography.body,
    color: '#000000',
    fontWeight: '600',
  },
  subtitle: {
    ...typography.subheadline,
    color: '#8E8E93',
    marginTop: spacing.xs / 2,
  },
  rightIcon: {
    marginLeft: spacing.md,
  },
  separator: {
    height: 1,
    backgroundColor: '#C7C7CC',
    marginLeft: spacing.lg,
  },
});
