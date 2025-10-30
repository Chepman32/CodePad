import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Commit } from '@types/index';
import { spacing, typography } from '@constants/theme';
import { format } from 'date-fns';

interface CommitItemProps {
  commit: Commit;
  onPress: (commit: Commit) => void;
}

export const CommitItem: React.FC<CommitItemProps> = ({ commit, onPress }) => {
  const formatDate = (date: Date) => {
    return format(date, 'MMM dd, yyyy • HH:mm');
  };

  const getChangesSummary = () => {
    const added = commit.changes.filter((c) => c.type === 'added').length;
    const modified = commit.changes.filter((c) => c.type === 'modified').length;
    const deleted = commit.changes.filter((c) => c.type === 'deleted').length;

    const parts: string[] = [];
    if (added > 0) parts.push(`+${added}`);
    if (modified > 0) parts.push(`~${modified}`);
    if (deleted > 0) parts.push(`-${deleted}`);

    return parts.join(' ');
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(commit)}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <Text style={styles.message} numberOfLines={2}>
          {commit.message}
        </Text>
        <Text style={styles.changes}>{getChangesSummary()}</Text>
      </View>
      <View style={styles.footer}>
        <Text style={styles.author}>{commit.author}</Text>
        <Text style={styles.date}>{formatDate(commit.timestamp)}</Text>
      </View>
      <View style={styles.divider} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  message: {
    ...typography.body,
    color: '#000000',
    fontWeight: '600',
    flex: 1,
  },
  changes: {
    ...typography.caption1,
    color: '#007AFF',
    fontFamily: 'Menlo',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  author: {
    ...typography.caption1,
    color: '#8E8E93',
  },
  date: {
    ...typography.caption2,
    color: '#8E8E93',
  },
  divider: {
    height: 1,
    backgroundColor: '#C7C7CC',
    marginTop: spacing.md,
  },
});
