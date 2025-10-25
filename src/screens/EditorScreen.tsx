import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useEditorStore } from '@stores/editorStore';
import { useSettingsStore } from '@stores/settingsStore';
import { IconButton } from '@components/ui/IconButton';
import { Tabs } from '@components/ui/Tabs';
import { spacing, typography } from '@constants/theme';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '@types/index';

interface EditorScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Editor'>;
  route: RouteProp<RootStackParamList, 'Editor'>;
}

export const EditorScreen: React.FC<EditorScreenProps> = ({ navigation, route }) => {
  const { workspaceId, fileId } = route.params;
  const {
    files,
    openFiles,
    activeFile,
    fetchFiles,
    updateFile,
    openFile,
    closeFile,
    setActiveFile,
  } = useEditorStore();
  const { fontSize, tabSize, lineNumbers, wordWrap, autoSave } = useSettingsStore();
  const [content, setContent] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    fetchFiles(workspaceId);
  }, [workspaceId]);

  useEffect(() => {
    if (fileId) {
      const file = files.find((f) => f.id === fileId);
      if (file) {
        openFile(file);
        setContent(file.content);
      }
    }
  }, [fileId, files]);

  useEffect(() => {
    if (activeFile) {
      setContent(activeFile.content);
      setHasChanges(false);
    }
  }, [activeFile]);

  const handleContentChange = (text: string) => {
    setContent(text);
    setHasChanges(true);

    if (autoSave && activeFile) {
      const timeoutId = setTimeout(() => {
        updateFile(activeFile.id, text);
        setHasChanges(false);
      }, 1000);

      return () => clearTimeout(timeoutId);
    }
  };

  const handleSave = () => {
    if (activeFile && hasChanges) {
      updateFile(activeFile.id, content);
      setHasChanges(false);
    }
  };

  const tabs = openFiles.map((file) => ({
    id: file.id,
    label: file.name,
    content: (
      <View style={styles.editorContainer}>
        {lineNumbers && (
          <View style={styles.lineNumbers}>
            {content.split('\n').map((_, index) => (
              <Text key={index} style={styles.lineNumber}>
                {index + 1}
              </Text>
            ))}
          </View>
        )}
        <ScrollView style={styles.codeScroll}>
          <TextInput
            style={[
              styles.codeInput,
              { fontSize, wordWrap: wordWrap ? 'break-word' : 'normal' },
            ]}
            value={content}
            onChangeText={handleContentChange}
            multiline
            placeholder="Start coding..."
            placeholderTextColor="#8E8E93"
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            textAlignVertical="top"
          />
        </ScrollView>
      </View>
    ),
  }));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.toolbar}>
        <IconButton
          icon={<Text style={styles.icon}>‹</Text>}
          onPress={() => navigation.goBack()}
          size="medium"
          variant="ghost"
        />
        <View style={styles.toolbarCenter}>
          <Text style={styles.fileName}>{activeFile?.name || 'No file open'}</Text>
          {hasChanges && <Text style={styles.unsavedIndicator}>●</Text>}
        </View>
        <View style={styles.toolbarRight}>
          <IconButton
            icon={<Text style={styles.icon}>⋮</Text>}
            onPress={() => navigation.navigate('Settings')}
            size="medium"
            variant="ghost"
          />
          {!autoSave && hasChanges && (
            <IconButton
              icon={<Text style={styles.icon}>💾</Text>}
              onPress={handleSave}
              size="medium"
              variant="primary"
            />
          )}
        </View>
      </View>

      {openFiles.length > 0 ? (
        <Tabs
          tabs={tabs}
          defaultTab={activeFile?.id}
          onChange={(tabId) => {
            const file = openFiles.find((f) => f.id === tabId);
            if (file) setActiveFile(file);
          }}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No files open</Text>
          <Text style={styles.emptySubtext}>Open a file to start editing</Text>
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
  toolbarCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  toolbarRight: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  fileName: {
    ...typography.headline,
    color: '#000000',
  },
  unsavedIndicator: {
    color: '#FF9500',
    fontSize: 16,
  },
  icon: {
    fontSize: 24,
    color: '#007AFF',
  },
  editorContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  lineNumbers: {
    backgroundColor: '#F5F5F7',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
    borderRightWidth: 1,
    borderRightColor: '#C7C7CC',
  },
  lineNumber: {
    ...typography.caption1,
    color: '#8E8E93',
    fontFamily: 'Menlo',
    lineHeight: 20,
  },
  codeScroll: {
    flex: 1,
  },
  codeInput: {
    flex: 1,
    padding: spacing.md,
    ...typography.body,
    fontFamily: 'Menlo',
    color: '#000000',
    lineHeight: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    ...typography.title2,
    color: '#000000',
    marginBottom: spacing.sm,
  },
  emptySubtext: {
    ...typography.body,
    color: '#8E8E93',
  },
});
