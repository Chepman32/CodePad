import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Pressable,
} from 'react-native';
import { useWorkspaceStore } from '@stores/workspaceStore';
import { List } from '@components/ui/List';
import { Button } from '@components/ui/Button';
import { Modal } from '@components/ui/Modal';
import { Input } from '@components/ui/Input';
import { spacing, typography } from '@constants/theme';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@types/index';

interface WorkspacesScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Workspaces'>;
}

export const WorkspacesScreen: React.FC<WorkspacesScreenProps> = ({ navigation }) => {
  const { workspaces, loading, fetchWorkspaces, createWorkspace, setCurrentWorkspace } =
    useWorkspaceStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [newWorkspaceTitle, setNewWorkspaceTitle] = useState('');
  const [newWorkspaceDescription, setNewWorkspaceDescription] = useState('');

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const handleCreateWorkspace = async () => {
    if (!newWorkspaceTitle.trim()) return;

    await createWorkspace(newWorkspaceTitle, newWorkspaceDescription);
    setModalVisible(false);
    setNewWorkspaceTitle('');
    setNewWorkspaceDescription('');
  };

  const handleWorkspacePress = (workspace: any) => {
    setCurrentWorkspace(workspace);
    navigation.navigate('Editor', { workspaceId: workspace.id });
  };

  const listItems = workspaces.map((workspace) => ({
    id: workspace.id,
    title: workspace.title,
    subtitle: workspace.description || `Updated ${workspace.updatedAt.toLocaleDateString()}`,
    rightIcon: <Text style={styles.chevron}>›</Text>,
    onPress: () => handleWorkspacePress(workspace),
  }));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Workspaces</Text>
        <Button
          title="New Workspace"
          onPress={() => setModalVisible(true)}
          size="small"
        />
      </View>

      {workspaces.length === 0 && !loading ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No workspaces yet</Text>
          <Text style={styles.emptySubtext}>Create your first workspace to get started</Text>
          <Button
            title="Create Workspace"
            onPress={() => setModalVisible(true)}
            style={styles.emptyButton}
          />
        </View>
      ) : (
        <List items={listItems} />
      )}

      <Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        animationType="scale"
      >
        <Text style={styles.modalTitle}>New Workspace</Text>
        <Input
          label="Title"
          value={newWorkspaceTitle}
          onChangeText={setNewWorkspaceTitle}
          placeholder="My Workspace"
          autoFocus
        />
        <Input
          label="Description (optional)"
          value={newWorkspaceDescription}
          onChangeText={setNewWorkspaceDescription}
          placeholder="Describe your workspace"
          multiline
          numberOfLines={3}
        />
        <View style={styles.modalButtons}>
          <Button
            title="Cancel"
            variant="ghost"
            onPress={() => setModalVisible(false)}
            style={styles.modalButton}
          />
          <Button
            title="Create"
            onPress={handleCreateWorkspace}
            style={styles.modalButton}
            disabled={!newWorkspaceTitle.trim()}
          />
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#C7C7CC',
  },
  title: {
    ...typography.largeTitle,
    color: '#000000',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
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
    marginBottom: spacing.xl,
  },
  emptyButton: {
    minWidth: 200,
  },
  chevron: {
    ...typography.title1,
    color: '#8E8E93',
  },
  modalTitle: {
    ...typography.title2,
    color: '#000000',
    marginBottom: spacing.lg,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  modalButton: {
    minWidth: 100,
  },
});
