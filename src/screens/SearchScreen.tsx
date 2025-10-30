import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useEditorStore } from '@stores/editorStore';
import { SearchBar, SearchOptions } from '@components/search/SearchBar';
import { CodeSearch, SearchMatch } from '@utils/search';
import { IconButton } from '@components/ui/IconButton';
import { spacing, typography } from '@constants/theme';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '@types/index';

interface SearchScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Search'>;
  route: RouteProp<RootStackParamList, 'Search'>;
}

interface FileSearchResult {
  fileId: string;
  fileName: string;
  matches: SearchMatch[];
}

export const SearchScreen: React.FC<SearchScreenProps> = ({
  navigation,
  route,
}) => {
  const { workspaceId } = route.params;
  const { files, fetchFiles } = useEditorStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOptions, setSearchOptions] = useState<SearchOptions>({
    caseSensitive: false,
    wholeWord: false,
    regex: false,
  });
  const [results, setResults] = useState<FileSearchResult[]>([]);
  const [showReplace, setShowReplace] = useState(false);

  useEffect(() => {
    fetchFiles(workspaceId);
  }, [workspaceId]);

  const performSearch = (query: string, options: SearchOptions) => {
    setSearchQuery(query);
    setSearchOptions(options);

    if (!query) {
      setResults([]);
      return;
    }

    const searchResults: FileSearchResult[] = [];

    files.forEach((file) => {
      const matches = CodeSearch.search(file.content, query, options);
      if (matches.length > 0) {
        searchResults.push({
          fileId: file.id,
          fileName: file.name,
          matches,
        });
      }
    });

    setResults(searchResults);
  };

  const handleReplace = (replacement: string) => {
    // Replace in the currently selected file
    // This would be implemented with editor integration
    console.log('Replace one:', replacement);
  };

  const handleReplaceAll = (replacement: string) => {
    if (!searchQuery) return;

    // Replace in all files
    results.forEach((result) => {
      const file = files.find((f) => f.id === result.fileId);
      if (file) {
        const newContent = CodeSearch.replace(
          file.content,
          searchQuery,
          replacement,
          searchOptions
        );
        // Update file with new content
        // This would be done through the editor store
        console.log('Replace all in file:', file.name);
      }
    });
  };

  const handleMatchPress = (fileId: string, match: SearchMatch) => {
    navigation.navigate('Editor', { workspaceId, fileId });
    // In a real implementation, we would also scroll to the match position
  };

  const totalMatches = results.reduce(
    (sum, result) => sum + result.matches.length,
    0
  );

  const renderMatch = (
    fileResult: FileSearchResult,
    match: SearchMatch,
    index: number
  ) => {
    const file = files.find((f) => f.id === fileResult.fileId);
    if (!file) return null;

    const lines = file.content.split('\n');
    const line = lines[match.line] || '';
    const before = line.substring(0, match.column);
    const matchText = line.substring(match.column, match.column + match.length);
    const after = line.substring(match.column + match.length);

    return (
      <TouchableOpacity
        key={`${fileResult.fileId}-${index}`}
        style={styles.matchItem}
        onPress={() => handleMatchPress(fileResult.fileId, match)}
      >
        <View style={styles.matchHeader}>
          <Text style={styles.matchLine}>Line {match.line + 1}</Text>
          <Text style={styles.matchColumn}>Col {match.column + 1}</Text>
        </View>
        <View style={styles.matchContent}>
          <Text style={styles.matchText}>
            <Text>{before}</Text>
            <Text style={styles.matchHighlight}>{matchText}</Text>
            <Text>{after}</Text>
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderFileResult = ({ item }: { item: FileSearchResult }) => {
    return (
      <View style={styles.fileResult}>
        <View style={styles.fileHeader}>
          <Text style={styles.fileName}>{item.fileName}</Text>
          <Text style={styles.matchCount}>
            {item.matches.length} {item.matches.length === 1 ? 'match' : 'matches'}
          </Text>
        </View>
        {item.matches.map((match, index) => renderMatch(item, match, index))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.toolbar}>
        <IconButton
          icon={<Text style={styles.icon}>‹</Text>}
          onPress={() => navigation.goBack()}
          size="medium"
          variant="ghost"
        />
        <Text style={styles.title}>Search in Workspace</Text>
        <IconButton
          icon={<Text style={styles.icon}>{showReplace ? '🔍' : '🔄'}</Text>}
          onPress={() => setShowReplace(!showReplace)}
          size="medium"
          variant="ghost"
        />
      </View>

      <SearchBar
        onSearch={performSearch}
        onReplace={handleReplace}
        onReplaceAll={handleReplaceAll}
        showReplace={showReplace}
        matchCount={totalMatches}
        currentMatch={0}
      />

      {results.length > 0 ? (
        <FlatList
          data={results}
          renderItem={renderFileResult}
          keyExtractor={(item) => item.fileId}
          style={styles.resultsList}
        />
      ) : searchQuery ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No matches found</Text>
          <Text style={styles.emptySubtext}>
            Try adjusting your search query or options
          </Text>
        </View>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Start searching</Text>
          <Text style={styles.emptySubtext}>
            Enter a search query to find matches across files
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#C7C7CC',
  },
  title: {
    ...typography.headline,
    color: '#000000',
    flex: 1,
    textAlign: 'center',
  },
  icon: {
    fontSize: 24,
    color: '#007AFF',
  },
  resultsList: {
    flex: 1,
  },
  fileResult: {
    borderBottomWidth: 1,
    borderBottomColor: '#C7C7CC',
    paddingVertical: spacing.md,
  },
  fileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  fileName: {
    ...typography.headline,
    color: '#000000',
    fontWeight: '600',
  },
  matchCount: {
    ...typography.caption1,
    color: '#8E8E93',
  },
  matchItem: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: '#F5F5F7',
    marginHorizontal: spacing.md,
    marginBottom: spacing.xs,
    borderRadius: 8,
  },
  matchHeader: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xs,
  },
  matchLine: {
    ...typography.caption2,
    color: '#8E8E93',
    fontFamily: 'Menlo',
  },
  matchColumn: {
    ...typography.caption2,
    color: '#8E8E93',
    fontFamily: 'Menlo',
  },
  matchContent: {
    paddingVertical: spacing.xs,
  },
  matchText: {
    ...typography.body,
    fontFamily: 'Menlo',
    color: '#000000',
  },
  matchHighlight: {
    backgroundColor: '#FFFF00',
    color: '#000000',
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyText: {
    ...typography.title2,
    color: '#000000',
    marginBottom: spacing.sm,
  },
  emptySubtext: {
    ...typography.body,
    color: '#8E8E93',
    textAlign: 'center',
  },
});
