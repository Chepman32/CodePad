import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Snippet } from '@types/index';
import { spacing, typography } from '@constants/theme';
import { format } from 'date-fns';

interface SnippetCardProps {
  snippet: Snippet;
  onPress: (snippet: Snippet) => void;
  onDelete?: (id: string) => void;
}

export const SnippetCard: React.FC<SnippetCardProps> = ({
  snippet,
  onPress,
  onDelete,
}) => {
  const formatDate = (date: Date) => {
    return format(date, 'MMM dd, yyyy');
  };

  const getLanguageColor = (language: string): string => {
    const colors: Record<string, string> = {
      javascript: '#F7DF1E',
      typescript: '#3178C6',
      python: '#3776AB',
      java: '#007396',
      cpp: '#00599C',
      rust: '#000000',
      go: '#00ADD8',
      ruby: '#CC342D',
      php: '#777BB4',
      swift: '#FA7343',
      kotlin: '#7F52FF',
      html: '#E34F26',
      css: '#1572B6',
    };
    return colors[language] || '#8E8E93';
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(snippet)}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {snippet.title}
        </Text>
        <View
          style={[
            styles.languageBadge,
            { backgroundColor: getLanguageColor(snippet.language) + '20' },
          ]}
        >
          <Text
            style={[
              styles.languageText,
              { color: getLanguageColor(snippet.language) },
            ]}
          >
            {snippet.language}
          </Text>
        </View>
      </View>

      <View style={styles.codePreview}>
        <Text style={styles.code} numberOfLines={3}>
          {snippet.code}
        </Text>
      </View>

      {snippet.tags.length > 0 && (
        <View style={styles.tagsContainer}>
          {snippet.tags.slice(0, 3).map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          ))}
          {snippet.tags.length > 3 && (
            <Text style={styles.moreTagsText}>
              +{snippet.tags.length - 3} more
            </Text>
          )}
        </View>
      )}

      <View style={styles.footer}>
        <Text style={styles.date}>{formatDate(snippet.updatedAt)}</Text>
        {onDelete && (
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              onDelete(snippet.id);
            }}
            style={styles.deleteButton}
          >
            <Text style={styles.deleteIcon}>🗑️</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#E5E5E7',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.headline,
    color: '#000000',
    fontWeight: '600',
    flex: 1,
    marginRight: spacing.sm,
  },
  languageBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 6,
  },
  languageText: {
    ...typography.caption2,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  codePreview: {
    backgroundColor: '#F5F5F7',
    borderRadius: 8,
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  code: {
    ...typography.caption1,
    fontFamily: 'Menlo',
    color: '#000000',
    lineHeight: 18,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  tag: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagText: {
    ...typography.caption2,
    color: '#007AFF',
  },
  moreTagsText: {
    ...typography.caption2,
    color: '#8E8E93',
    alignSelf: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    ...typography.caption2,
    color: '#8E8E93',
  },
  deleteButton: {
    padding: spacing.xs,
  },
  deleteIcon: {
    fontSize: 16,
  },
});
