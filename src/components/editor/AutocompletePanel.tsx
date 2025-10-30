import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {
  autocompleteEngine,
  CompletionItem,
  CompletionKind,
  AutocompleteContext,
} from '@utils/autocomplete';
import { spacing, typography } from '@constants/theme';

interface AutocompletePanelProps {
  context: AutocompleteContext;
  language: string;
  visible: boolean;
  onSelect: (item: CompletionItem) => void;
  onDismiss: () => void;
  position?: { x: number; y: number };
}

export const AutocompletePanel: React.FC<AutocompletePanelProps> = ({
  context,
  language,
  visible,
  onSelect,
  onDismiss,
  position = { x: 0, y: 0 },
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const completions = useMemo(() => {
    if (!context.currentWord) return [];
    return autocompleteEngine.getCompletions(context, language);
  }, [context, language]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [completions]);

  if (!visible || completions.length === 0) {
    return null;
  }

  const getKindIcon = (kind: CompletionKind): string => {
    switch (kind) {
      case CompletionKind.Method:
      case CompletionKind.Function:
        return '𝑓';
      case CompletionKind.Constructor:
        return '⚙';
      case CompletionKind.Field:
      case CompletionKind.Property:
        return '◆';
      case CompletionKind.Variable:
        return '𝑥';
      case CompletionKind.Class:
        return '𝐶';
      case CompletionKind.Interface:
        return '𝐼';
      case CompletionKind.Module:
        return '📦';
      case CompletionKind.Keyword:
        return '🔤';
      case CompletionKind.Snippet:
        return '⚡';
      case CompletionKind.File:
        return '📄';
      default:
        return '•';
    }
  };

  const getKindColor = (kind: CompletionKind): string => {
    switch (kind) {
      case CompletionKind.Method:
      case CompletionKind.Function:
        return '#AF52DE';
      case CompletionKind.Class:
      case CompletionKind.Constructor:
        return '#FF9500';
      case CompletionKind.Variable:
      case CompletionKind.Field:
      case CompletionKind.Property:
        return '#007AFF';
      case CompletionKind.Keyword:
        return '#FF2D55';
      case CompletionKind.Snippet:
        return '#34C759';
      default:
        return '#8E8E93';
    }
  };

  const handleSelect = (item: CompletionItem) => {
    onSelect(item);
    onDismiss();
  };

  const renderItem = ({ item, index }: { item: CompletionItem; index: number }) => {
    const isSelected = index === selectedIndex;

    return (
      <TouchableOpacity
        style={[styles.item, isSelected && styles.itemSelected]}
        onPress={() => handleSelect(item)}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: getKindColor(item.kind) + '20' },
          ]}
        >
          <Text
            style={[styles.icon, { color: getKindColor(item.kind) }]}
          >
            {getKindIcon(item.kind)}
          </Text>
        </View>
        <View style={styles.content}>
          <Text style={styles.label} numberOfLines={1}>
            {item.label}
          </Text>
          {item.detail && (
            <Text style={styles.detail} numberOfLines={1}>
              {item.detail}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const windowHeight = Dimensions.get('window').height;
  const maxHeight = Math.min(300, windowHeight * 0.4);

  return (
    <View
      style={[
        styles.container,
        {
          top: position.y,
          left: position.x,
          maxHeight,
        },
      ]}
    >
      <FlatList
        data={completions.slice(0, 10)} // Limit to 10 items
        renderItem={renderItem}
        keyExtractor={(item, index) => `${item.label}-${index}`}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {completions.length > 10
            ? `${completions.length - 10} more...`
            : `${completions.length} suggestions`}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C7C7CC',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    minWidth: 250,
    maxWidth: 400,
    overflow: 'hidden',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F7',
  },
  itemSelected: {
    backgroundColor: '#E3F2FD',
  },
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  icon: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  label: {
    ...typography.body,
    color: '#000000',
    fontWeight: '600',
    fontFamily: 'Menlo',
  },
  detail: {
    ...typography.caption1,
    color: '#8E8E93',
    marginTop: 2,
  },
  footer: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    backgroundColor: '#F5F5F7',
    borderTopWidth: 1,
    borderTopColor: '#C7C7CC',
  },
  footerText: {
    ...typography.caption2,
    color: '#8E8E93',
    textAlign: 'center',
  },
});
