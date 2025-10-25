import React, { useState } from 'react';
import {
  View,
  Pressable,
  Text,
  StyleSheet,
  ScrollView,
  LayoutChangeEvent,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { spacing, typography, borderRadius } from '@constants/theme';

interface Tab {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  defaultTab?: string;
  onChange?: (tabId: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, defaultTab, onChange }) => {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);
  const [tabLayouts, setTabLayouts] = useState<{ [key: string]: { x: number; width: number } }>(
    {}
  );

  const indicatorX = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);

  const handleTabPress = (tabId: string) => {
    setActiveTab(tabId);
    onChange?.(tabId);

    const layout = tabLayouts[tabId];
    if (layout) {
      indicatorX.value = withSpring(layout.x, { stiffness: 240, damping: 18 });
      indicatorWidth.value = withSpring(layout.width, { stiffness: 240, damping: 18 });
    }
  };

  const handleTabLayout = (tabId: string, event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    setTabLayouts((prev) => ({ ...prev, [tabId]: { x, width } }));

    if (tabId === activeTab) {
      indicatorX.value = x;
      indicatorWidth.value = width;
    }
  };

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    width: indicatorWidth.value,
  }));

  const activeContent = tabs.find((tab) => tab.id === activeTab)?.content;

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsContainer}
      >
        <View style={styles.tabs}>
          <Animated.View style={[styles.indicator, indicatorStyle]} />
          {tabs.map((tab) => (
            <Pressable
              key={tab.id}
              style={styles.tab}
              onPress={() => handleTabPress(tab.id)}
              onLayout={(event) => handleTabLayout(tab.id, event)}
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === tab.id }}
            >
              <Text
                style={[styles.tabLabel, activeTab === tab.id && styles.activeTabLabel]}
              >
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <View style={styles.contentContainer}>{activeContent}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabsContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#C7C7CC',
  },
  tabs: {
    flexDirection: 'row',
    position: 'relative',
  },
  tab: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minWidth: 80,
    alignItems: 'center',
  },
  tabLabel: {
    ...typography.body,
    color: '#8E8E93',
    fontWeight: '600',
  },
  activeTabLabel: {
    color: '#007AFF',
  },
  indicator: {
    position: 'absolute',
    bottom: 0,
    height: 3,
    backgroundColor: '#007AFF',
    borderRadius: borderRadius.sm,
  },
  contentContainer: {
    flex: 1,
  },
});
