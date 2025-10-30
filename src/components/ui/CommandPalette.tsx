import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal as RNModal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { commandPalette, Command, COMMAND_CATEGORIES } from '@utils/commands';
import { spacing, typography } from '@constants/theme';

interface CommandPaletteProps {
  visible: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  visible,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [commands, setCommands] = useState<Command[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const unsubscribe = commandPalette.subscribe((newCommands) => {
      setCommands(newCommands);
    });

    setCommands(commandPalette.getCommands());

    return unsubscribe;
  }, []);

  const filteredCommands = useMemo(() => {
    return commandPalette.searchCommands(query);
  }, [query, commands]);

  const groupedCommands = useMemo(() => {
    const groups = new Map<string, Command[]>();

    filteredCommands.forEach((command) => {
      const category = command.category;
      if (!groups.has(category)) {
        groups.set(category, []);
      }
      groups.get(category)!.push(command);
    });

    return Array.from(groups.entries()).map(([category, cmds]) => ({
      category,
      commands: cmds,
    }));
  }, [filteredCommands]);

  const handleExecute = (command: Command) => {
    commandPalette.executeCommand(command.id);
    onClose();
    setQuery('');
    setSelectedIndex(0);
  };

  const getCategoryInfo = (categoryId: string) => {
    return COMMAND_CATEGORIES.find((c) => c.id === categoryId) || {
      id: categoryId,
      label: categoryId,
      icon: '📌',
    };
  };

  const renderCommandItem = ({ item, index }: { item: Command; index: number }) => {
    const isSelected = index === selectedIndex;

    return (
      <TouchableOpacity
        style={[styles.commandItem, isSelected && styles.commandItemSelected]}
        onPress={() => handleExecute(item)}
        activeOpacity={0.7}
      >
        <View style={styles.commandIcon}>
          <Text style={styles.iconText}>{item.icon || '•'}</Text>
        </View>
        <View style={styles.commandContent}>
          <Text style={styles.commandLabel}>{item.label}</Text>
          <Text style={styles.commandDescription}>{item.description}</Text>
        </View>
        {item.shortcut && (
          <View style={styles.shortcut}>
            <Text style={styles.shortcutText}>{item.shortcut}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderCategory = ({
    item,
  }: {
    item: { category: string; commands: Command[] };
  }) => {
    const categoryInfo = getCategoryInfo(item.category);

    return (
      <View style={styles.categorySection}>
        <View style={styles.categoryHeader}>
          <Text style={styles.categoryIcon}>{categoryInfo.icon}</Text>
          <Text style={styles.categoryLabel}>{categoryInfo.label}</Text>
          <Text style={styles.categoryCount}>{item.commands.length}</Text>
        </View>
        {item.commands.map((command, index) => (
          <View key={command.id}>
            {renderCommandItem({ item: command, index })}
          </View>
        ))}
      </View>
    );
  };

  if (!visible) return null;

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.container}>
          <View style={styles.searchContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              value={query}
              onChangeText={setQuery}
              placeholder="Type a command or search..."
              placeholderTextColor="#8E8E93"
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
            />
            {query.length > 0 && (
              <TouchableOpacity
                onPress={() => setQuery('')}
                style={styles.clearButton}
              >
                <Text style={styles.clearIcon}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.resultContainer}>
            {groupedCommands.length > 0 ? (
              <FlatList
                data={groupedCommands}
                renderItem={renderCategory}
                keyExtractor={(item) => item.category}
                showsVerticalScrollIndicator={false}
              />
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No commands found</Text>
                <Text style={styles.emptySubtext}>
                  Try a different search term
                </Text>
              </View>
            )}
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {filteredCommands.length} command{filteredCommands.length !== 1 ? 's' : ''}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.footerLink}>ESC to close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </RNModal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  container: {
    width: '90%',
    maxWidth: 600,
    maxHeight: '80%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#C7C7CC',
    backgroundColor: '#F5F5F7',
  },
  searchIcon: {
    fontSize: 20,
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    color: '#000000',
    padding: 0,
  },
  clearButton: {
    padding: spacing.xs,
  },
  clearIcon: {
    fontSize: 16,
    color: '#8E8E93',
  },
  resultContainer: {
    flex: 1,
    maxHeight: 400,
  },
  categorySection: {
    marginVertical: spacing.sm,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: '#F5F5F7',
  },
  categoryIcon: {
    fontSize: 16,
    marginRight: spacing.sm,
  },
  categoryLabel: {
    ...typography.caption1,
    color: '#8E8E93',
    fontWeight: '600',
    textTransform: 'uppercase',
    flex: 1,
  },
  categoryCount: {
    ...typography.caption2,
    color: '#8E8E93',
    fontFamily: 'Menlo',
  },
  commandItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F7',
  },
  commandItemSelected: {
    backgroundColor: '#E3F2FD',
  },
  commandIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F5F7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  iconText: {
    fontSize: 16,
  },
  commandContent: {
    flex: 1,
  },
  commandLabel: {
    ...typography.body,
    color: '#000000',
    fontWeight: '600',
    marginBottom: 2,
  },
  commandDescription: {
    ...typography.caption1,
    color: '#8E8E93',
  },
  shortcut: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    backgroundColor: '#F5F5F7',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#C7C7CC',
  },
  shortcutText: {
    ...typography.caption2,
    color: '#8E8E93',
    fontFamily: 'Menlo',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyText: {
    ...typography.title3,
    color: '#000000',
    marginBottom: spacing.sm,
  },
  emptySubtext: {
    ...typography.body,
    color: '#8E8E93',
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#C7C7CC',
    backgroundColor: '#F5F5F7',
  },
  footerText: {
    ...typography.caption1,
    color: '#8E8E93',
  },
  footerLink: {
    ...typography.caption1,
    color: '#007AFF',
  },
});
