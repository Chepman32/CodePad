import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TextInput,
  Alert,
} from 'react-native';
import { useSnippetStore } from '@stores/snippetStore';
import { SnippetCard } from '@components/snippets/SnippetCard';
import { IconButton } from '@components/ui/IconButton';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { Modal } from '@components/ui/Modal';
import { spacing, typography } from '@constants/theme';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { Snippet } from '@types/index';

interface SnippetsScreenProps {
  navigation: NativeStackNavigationProp<any>;
}

export const SnippetsScreen: React.FC<SnippetsScreenProps> = ({ navigation }) => {
  const {
    snippets,
    fetchSnippets,
    createSnippet,
    updateSnippet,
    deleteSnippet,
    searchSnippets,
  } = useSnippetStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSnippet, setSelectedSnippet] = useState<Snippet | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    code: '',
    language: 'javascript',
    tags: '',
  });

  useEffect(() => {
    fetchSnippets();
  }, []);

  const filteredSnippets = searchQuery
    ? searchSnippets(searchQuery)
    : snippets;

  const handleCreate = async () => {
    if (!formData.title.trim() || !formData.code.trim()) {
      Alert.alert('Error', 'Title and code are required');
      return;
    }

    const tags = formData.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag);

    try {
      await createSnippet(
        formData.title,
        formData.code,
        formData.language,
        tags
      );
      setShowCreateModal(false);
      resetForm();
      Alert.alert('Success', 'Snippet created successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to create snippet');
    }
  };

  const handleUpdate = async () => {
    if (!selectedSnippet) return;

    if (!formData.title.trim() || !formData.code.trim()) {
      Alert.alert('Error', 'Title and code are required');
      return;
    }

    const tags = formData.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag);

    try {
      await updateSnippet(selectedSnippet.id, {
        title: formData.title,
        code: formData.code,
        language: formData.language,
        tags,
      });
      setShowEditModal(false);
      setSelectedSnippet(null);
      resetForm();
      Alert.alert('Success', 'Snippet updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update snippet');
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete Snippet',
      'Are you sure you want to delete this snippet?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteSnippet(id);
              Alert.alert('Success', 'Snippet deleted');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete snippet');
            }
          },
        },
      ]
    );
  };

  const handleSnippetPress = (snippet: Snippet) => {
    setSelectedSnippet(snippet);
    setFormData({
      title: snippet.title,
      code: snippet.code,
      language: snippet.language,
      tags: snippet.tags.join(', '),
    });
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      code: '',
      language: 'javascript',
      tags: '',
    });
  };

  const renderSnippetForm = (isEdit: boolean) => (
    <View style={styles.form}>
      <Input
        label="Title"
        value={formData.title}
        onChangeText={(text) => setFormData({ ...formData, title: text })}
        placeholder="My awesome snippet"
      />
      <Input
        label="Language"
        value={formData.language}
        onChangeText={(text) => setFormData({ ...formData, language: text })}
        placeholder="javascript"
      />
      <Input
        label="Code"
        value={formData.code}
        onChangeText={(text) => setFormData({ ...formData, code: text })}
        placeholder="Enter your code here..."
        multiline
        numberOfLines={10}
      />
      <Input
        label="Tags (comma-separated)"
        value={formData.tags}
        onChangeText={(text) => setFormData({ ...formData, tags: text })}
        placeholder="react, hooks, utility"
      />
      <View style={styles.formActions}>
        <Button
          title="Cancel"
          onPress={() => {
            isEdit ? setShowEditModal(false) : setShowCreateModal(false);
            resetForm();
          }}
          variant="ghost"
        />
        <Button
          title={isEdit ? 'Update' : 'Create'}
          onPress={isEdit ? handleUpdate : handleCreate}
          variant="primary"
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.toolbar}>
        <IconButton
          icon={<Text style={styles.icon}>‹</Text>}
          onPress={() => navigation.goBack()}
          size="medium"
          variant="ghost"
        />
        <Text style={styles.title}>Snippets</Text>
        <IconButton
          icon={<Text style={styles.icon}>+</Text>}
          onPress={() => setShowCreateModal(true)}
          size="medium"
          variant="ghost"
        />
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search snippets..."
          placeholderTextColor="#8E8E93"
        />
      </View>

      {filteredSnippets.length > 0 ? (
        <FlatList
          data={filteredSnippets}
          renderItem={({ item }) => (
            <SnippetCard
              snippet={item}
              onPress={handleSnippetPress}
              onDelete={handleDelete}
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            {searchQuery ? 'No snippets found' : 'No snippets yet'}
          </Text>
          <Text style={styles.emptySubtext}>
            {searchQuery
              ? 'Try a different search term'
              : 'Create your first snippet to get started'}
          </Text>
          {!searchQuery && (
            <Button
              title="Create Snippet"
              onPress={() => setShowCreateModal(true)}
              variant="primary"
            />
          )}
        </View>
      )}

      <Modal
        visible={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          resetForm();
        }}
        title="Create Snippet"
      >
        {renderSnippetForm(false)}
      </Modal>

      <Modal
        visible={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedSnippet(null);
          resetForm();
        }}
        title="Edit Snippet"
      >
        {renderSnippetForm(true)}
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F7',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: '#FFFFFF',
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
  searchContainer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#C7C7CC',
  },
  searchInput: {
    backgroundColor: '#F5F5F7',
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...typography.body,
    color: '#000000',
  },
  listContent: {
    padding: spacing.md,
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
  },
  emptySubtext: {
    ...typography.body,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  form: {
    gap: spacing.md,
    padding: spacing.md,
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.md,
    marginTop: spacing.md,
  },
});
