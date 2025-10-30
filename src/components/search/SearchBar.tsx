import React, { useState } from 'react';
import { View, TextInput, StyleSheet, Text } from 'react-native';
import { IconButton } from '@components/ui/IconButton';
import { Switch } from '@components/ui/Switch';
import { spacing, typography } from '@constants/theme';

export interface SearchBarProps {
  onSearch: (query: string, options: SearchOptions) => void;
  onReplace?: (replacement: string) => void;
  onReplaceAll?: (replacement: string) => void;
  showReplace?: boolean;
  matchCount?: number;
  currentMatch?: number;
}

export interface SearchOptions {
  caseSensitive: boolean;
  wholeWord: boolean;
  regex: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  onReplace,
  onReplaceAll,
  showReplace = false,
  matchCount = 0,
  currentMatch = 0,
}) => {
  const [query, setQuery] = useState('');
  const [replacement, setReplacement] = useState('');
  const [options, setOptions] = useState<SearchOptions>({
    caseSensitive: false,
    wholeWord: false,
    regex: false,
  });

  const handleSearch = () => {
    onSearch(query, options);
  };

  const handleReplace = () => {
    if (onReplace) {
      onReplace(replacement);
    }
  };

  const handleReplaceAll = () => {
    if (onReplaceAll) {
      onReplaceAll(replacement);
    }
  };

  const toggleOption = (key: keyof SearchOptions) => {
    const newOptions = { ...options, [key]: !options[key] };
    setOptions(newOptions);
    onSearch(query, newOptions);
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={(text) => {
            setQuery(text);
            onSearch(text, options);
          }}
          placeholder="Search..."
          placeholderTextColor="#8E8E93"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <View style={styles.matchCounter}>
          <Text style={styles.matchText}>
            {matchCount > 0 ? `${currentMatch + 1}/${matchCount}` : '0/0'}
          </Text>
        </View>
      </View>

      {showReplace && (
        <View style={styles.replaceRow}>
          <TextInput
            style={styles.input}
            value={replacement}
            onChangeText={setReplacement}
            placeholder="Replace..."
            placeholderTextColor="#8E8E93"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <IconButton
            icon={<Text style={styles.buttonIcon}>→</Text>}
            onPress={handleReplace}
            size="small"
            variant="ghost"
          />
          <IconButton
            icon={<Text style={styles.buttonIcon}>⇒</Text>}
            onPress={handleReplaceAll}
            size="small"
            variant="ghost"
          />
        </View>
      )}

      <View style={styles.optionsRow}>
        <View style={styles.option}>
          <Text style={styles.optionLabel}>Aa</Text>
          <Switch
            value={options.caseSensitive}
            onValueChange={() => toggleOption('caseSensitive')}
          />
        </View>
        <View style={styles.option}>
          <Text style={styles.optionLabel}>⎵W⎵</Text>
          <Switch
            value={options.wholeWord}
            onValueChange={() => toggleOption('wholeWord')}
          />
        </View>
        <View style={styles.option}>
          <Text style={styles.optionLabel}>.*</Text>
          <Switch
            value={options.regex}
            onValueChange={() => toggleOption('regex')}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F5F5F7',
    borderBottomWidth: 1,
    borderBottomColor: '#C7C7CC',
    padding: spacing.md,
    gap: spacing.sm,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  replaceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C7C7CC',
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...typography.body,
    color: '#000000',
  },
  matchCounter: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C7C7CC',
  },
  matchText: {
    ...typography.caption1,
    color: '#8E8E93',
    fontFamily: 'Menlo',
  },
  optionsRow: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  optionLabel: {
    ...typography.caption1,
    color: '#000000',
    fontFamily: 'Menlo',
    fontWeight: '600',
  },
  buttonIcon: {
    fontSize: 18,
    color: '#007AFF',
  },
});
