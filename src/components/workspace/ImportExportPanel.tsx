import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { WorkspaceImportExport } from '@utils/workspaceImportExport';
import { Button } from '@components/ui/Button';
import { spacing, typography } from '@constants/theme';
import { format } from 'date-fns';

interface ImportExportPanelProps {
  onImport: (filepath: string) => void;
  onExport: () => void;
}

export const ImportExportPanel: React.FC<ImportExportPanelProps> = ({
  onImport,
  onExport,
}) => {
  const [exports, setExports] = useState<
    Array<{ name: string; path: string; size: number; date: Date }>
  >([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadExports();
  }, []);

  const loadExports = async () => {
    setLoading(true);
    try {
      const exportList = await WorkspaceImportExport.listExports();
      setExports(exportList);
    } catch (error) {
      console.error('Failed to load exports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async (filepath: string) => {
    try {
      const validation = await WorkspaceImportExport.validateExport(filepath);
      if (!validation.valid) {
        Alert.alert('Invalid Export', validation.error || 'Unknown error');
        return;
      }

      Alert.alert(
        'Import Workspace',
        'This will import the workspace and all its files. Continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Import',
            onPress: () => onImport(filepath),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to validate export file');
    }
  };

  const handleDelete = async (filepath: string) => {
    Alert.alert(
      'Delete Export',
      'Are you sure you want to delete this export file?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await WorkspaceImportExport.deleteExport(filepath);
              await loadExports();
              Alert.alert('Success', 'Export deleted');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete export');
            }
          },
        },
      ]
    );
  };

  const handleShare = async (filepath: string) => {
    try {
      await WorkspaceImportExport.shareExport(filepath);
    } catch (error) {
      Alert.alert('Error', 'Failed to share export');
    }
  };

  const renderExportItem = ({
    item,
  }: {
    item: { name: string; path: string; size: number; date: Date };
  }) => {
    return (
      <View style={styles.exportItem}>
        <View style={styles.exportInfo}>
          <Text style={styles.exportName} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={styles.exportMeta}>
            <Text style={styles.exportDate}>
              {format(item.date, 'MMM dd, yyyy • HH:mm')}
            </Text>
            <Text style={styles.exportSize}>
              {WorkspaceImportExport.formatFileSize(item.size)}
            </Text>
          </View>
        </View>
        <View style={styles.exportActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleImport(item.path)}
          >
            <Text style={styles.actionIcon}>📥</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleShare(item.path)}
          >
            <Text style={styles.actionIcon}>📤</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleDelete(item.path)}
          >
            <Text style={styles.actionIcon}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Import & Export</Text>
        <Button
          title="Export Current Workspace"
          onPress={onExport}
          variant="primary"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Available Exports</Text>
        {exports.length > 0 ? (
          <FlatList
            data={exports}
            renderItem={renderExportItem}
            keyExtractor={(item) => item.path}
            refreshing={loading}
            onRefresh={loadExports}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No exports available</Text>
            <Text style={styles.emptySubtext}>
              Export a workspace to see it here
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#C7C7CC',
    gap: spacing.md,
  },
  title: {
    ...typography.title2,
    color: '#000000',
    fontWeight: '600',
  },
  section: {
    flex: 1,
    padding: spacing.md,
  },
  sectionTitle: {
    ...typography.headline,
    color: '#000000',
    fontWeight: '600',
    marginBottom: spacing.md,
  },
  exportItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: '#F5F5F7',
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  exportInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  exportName: {
    ...typography.body,
    color: '#000000',
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  exportMeta: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  exportDate: {
    ...typography.caption1,
    color: '#8E8E93',
  },
  exportSize: {
    ...typography.caption1,
    color: '#8E8E93',
    fontFamily: 'Menlo',
  },
  exportActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C7C7CC',
  },
  actionIcon: {
    fontSize: 16,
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
});
