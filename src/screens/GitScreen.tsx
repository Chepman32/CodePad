import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  ScrollView,
  Alert,
} from 'react-native';
import { useGitStore } from '@stores/gitStore';
import { useEditorStore } from '@stores/editorStore';
import { CommitItem } from '@components/git/CommitItem';
import { IconButton } from '@components/ui/IconButton';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { Modal } from '@components/ui/Modal';
import { spacing, typography } from '@constants/theme';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList, Commit, FileChange } from '@types/index';

interface GitScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Git'>;
  route: RouteProp<RootStackParamList, 'Git'>;
}

export const GitScreen: React.FC<GitScreenProps> = ({ navigation, route }) => {
  const { workspaceId } = route.params;
  const { commits, fetchCommits, createCommit, getCommitDiff, initWorkspace } =
    useGitStore();
  const { files, fetchFiles } = useEditorStore();
  const [showCommitModal, setShowCommitModal] = useState(false);
  const [showDiffModal, setShowDiffModal] = useState(false);
  const [commitMessage, setCommitMessage] = useState('');
  const [commitAuthor, setCommitAuthor] = useState('Developer');
  const [selectedCommit, setSelectedCommit] = useState<Commit | null>(null);
  const [commitDiff, setCommitDiff] = useState<FileChange[]>([]);

  useEffect(() => {
    fetchFiles(workspaceId);
    fetchCommits(workspaceId);
  }, [workspaceId]);

  useEffect(() => {
    if (files.length > 0) {
      initWorkspace(workspaceId, files);
    }
  }, [files, workspaceId]);

  const handleCreateCommit = async () => {
    if (!commitMessage.trim()) {
      Alert.alert('Error', 'Please enter a commit message');
      return;
    }

    try {
      await createCommit(workspaceId, commitMessage, commitAuthor, files);
      setCommitMessage('');
      setShowCommitModal(false);
      Alert.alert('Success', 'Commit created successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to create commit');
    }
  };

  const handleCommitPress = async (commit: Commit) => {
    const diff = await getCommitDiff(commit.id);
    setSelectedCommit(commit);
    setCommitDiff(diff);
    setShowDiffModal(true);
  };

  const renderDiffLine = (line: string, index: number) => {
    let style = styles.diffLineNormal;
    if (line.startsWith('+')) {
      style = styles.diffLineAdded;
    } else if (line.startsWith('-')) {
      style = styles.diffLineRemoved;
    }

    return (
      <Text key={index} style={[styles.diffLine, style]}>
        {line}
      </Text>
    );
  };

  const renderCommitDiff = () => {
    if (!selectedCommit) return null;

    return (
      <Modal
        visible={showDiffModal}
        onClose={() => setShowDiffModal(false)}
        title={selectedCommit.message}
      >
        <ScrollView style={styles.diffContainer}>
          {commitDiff.map((change, index) => (
            <View key={index} style={styles.fileChange}>
              <View style={styles.fileChangeHeader}>
                <Text style={styles.fileName}>{change.fileName}</Text>
                <Text style={styles.changeType}>
                  {change.type === 'added' ? '+' : change.type === 'deleted' ? '-' : '~'}
                </Text>
              </View>
              <View style={styles.diffContent}>
                {change.diff.split('\n').map((line, i) => renderDiffLine(line, i))}
              </View>
            </View>
          ))}
        </ScrollView>
      </Modal>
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
        <Text style={styles.title}>Git History</Text>
        <IconButton
          icon={<Text style={styles.icon}>+</Text>}
          onPress={() => setShowCommitModal(true)}
          size="medium"
          variant="ghost"
        />
      </View>

      {commits.length > 0 ? (
        <FlatList
          data={commits}
          renderItem={({ item }) => (
            <CommitItem commit={item} onPress={handleCommitPress} />
          )}
          keyExtractor={(item) => item.id}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No commits yet</Text>
          <Text style={styles.emptySubtext}>
            Create your first commit to track changes
          </Text>
          <Button
            title="Create Commit"
            onPress={() => setShowCommitModal(true)}
            variant="primary"
          />
        </View>
      )}

      <Modal
        visible={showCommitModal}
        onClose={() => setShowCommitModal(false)}
        title="Create Commit"
      >
        <View style={styles.commitForm}>
          <Input
            label="Author"
            value={commitAuthor}
            onChangeText={setCommitAuthor}
            placeholder="Your name"
          />
          <Input
            label="Commit Message"
            value={commitMessage}
            onChangeText={setCommitMessage}
            placeholder="Describe your changes..."
            multiline
            numberOfLines={4}
          />
          <View style={styles.formActions}>
            <Button
              title="Cancel"
              onPress={() => setShowCommitModal(false)}
              variant="ghost"
            />
            <Button
              title="Commit"
              onPress={handleCreateCommit}
              variant="primary"
            />
          </View>
        </View>
      </Modal>

      {renderCommitDiff()}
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
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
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
    marginBottom: spacing.lg,
  },
  commitForm: {
    gap: spacing.md,
    padding: spacing.md,
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  diffContainer: {
    flex: 1,
    padding: spacing.md,
  },
  fileChange: {
    marginBottom: spacing.lg,
  },
  fileChangeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: '#F5F5F7',
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  fileName: {
    ...typography.headline,
    color: '#000000',
    fontWeight: '600',
  },
  changeType: {
    ...typography.title3,
    color: '#007AFF',
    fontFamily: 'Menlo',
  },
  diffContent: {
    backgroundColor: '#F5F5F7',
    borderRadius: 8,
    padding: spacing.md,
  },
  diffLine: {
    ...typography.caption1,
    fontFamily: 'Menlo',
    lineHeight: 18,
  },
  diffLineNormal: {
    color: '#000000',
  },
  diffLineAdded: {
    color: '#34C759',
    backgroundColor: '#34C75920',
  },
  diffLineRemoved: {
    color: '#FF3B30',
    backgroundColor: '#FF3B3020',
  },
});
