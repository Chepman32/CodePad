import RNFS from 'react-native-fs';
import { Workspace, File, Commit, Snippet } from '@types/index';

export interface ExportedWorkspace {
  version: string;
  exportedAt: string;
  workspace: Workspace;
  files: File[];
  commits?: Commit[];
  metadata: {
    fileCount: number;
    totalSize: number;
    commitCount: number;
  };
}

export interface ExportOptions {
  includeCommits?: boolean;
  format?: 'json' | 'zip';
}

export interface ImportOptions {
  overwrite?: boolean;
  preserveIds?: boolean;
}

export class WorkspaceImportExport {
  private static readonly EXPORT_VERSION = '1.0.0';
  private static readonly EXPORT_DIR = `${RNFS.DocumentDirectoryPath}/exports`;

  /**
   * Export a workspace to a JSON file
   */
  static async exportWorkspace(
    workspace: Workspace,
    files: File[],
    commits: Commit[] = [],
    options: ExportOptions = {}
  ): Promise<string> {
    const { includeCommits = true, format = 'json' } = options;

    // Ensure export directory exists
    await this.ensureExportDirectory();

    // Calculate metadata
    const totalSize = files.reduce((sum, file) => sum + file.size, 0);

    // Create export object
    const exportData: ExportedWorkspace = {
      version: this.EXPORT_VERSION,
      exportedAt: new Date().toISOString(),
      workspace,
      files,
      commits: includeCommits ? commits : undefined,
      metadata: {
        fileCount: files.length,
        totalSize,
        commitCount: commits.length,
      },
    };

    // Generate filename
    const timestamp = new Date().getTime();
    const sanitizedTitle = workspace.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const filename = `${sanitizedTitle}_${timestamp}.json`;
    const filepath = `${this.EXPORT_DIR}/${filename}`;

    // Write to file
    await RNFS.writeFile(filepath, JSON.stringify(exportData, null, 2), 'utf8');

    return filepath;
  }

  /**
   * Import a workspace from a JSON file
   */
  static async importWorkspace(
    filepath: string,
    options: ImportOptions = {}
  ): Promise<ExportedWorkspace> {
    const { preserveIds = false } = options;

    // Read file
    const content = await RNFS.readFile(filepath, 'utf8');
    const exportData: ExportedWorkspace = JSON.parse(content);

    // Validate version
    if (!this.isCompatibleVersion(exportData.version)) {
      throw new Error(
        `Incompatible export version: ${exportData.version}. Expected: ${this.EXPORT_VERSION}`
      );
    }

    // If not preserving IDs, generate new ones
    if (!preserveIds) {
      exportData.workspace.id = this.generateId();
      exportData.files = exportData.files.map((file) => ({
        ...file,
        id: this.generateId(),
        workspaceId: exportData.workspace.id,
      }));

      if (exportData.commits) {
        exportData.commits = exportData.commits.map((commit) => ({
          ...commit,
          id: this.generateId(),
          workspaceId: exportData.workspace.id,
        }));
      }
    }

    return exportData;
  }

  /**
   * Export multiple workspaces
   */
  static async exportMultipleWorkspaces(
    workspaces: Array<{
      workspace: Workspace;
      files: File[];
      commits: Commit[];
    }>,
    options: ExportOptions = {}
  ): Promise<string> {
    await this.ensureExportDirectory();

    const timestamp = new Date().getTime();
    const filename = `workspaces_backup_${timestamp}.json`;
    const filepath = `${this.EXPORT_DIR}/${filename}`;

    const exportData = {
      version: this.EXPORT_VERSION,
      exportedAt: new Date().toISOString(),
      workspaces: workspaces.map(({ workspace, files, commits }) => ({
        workspace,
        files,
        commits: options.includeCommits ? commits : undefined,
        metadata: {
          fileCount: files.length,
          totalSize: files.reduce((sum, f) => sum + f.size, 0),
          commitCount: commits.length,
        },
      })),
    };

    await RNFS.writeFile(filepath, JSON.stringify(exportData, null, 2), 'utf8');

    return filepath;
  }

  /**
   * Export workspace as individual files
   */
  static async exportWorkspaceAsFiles(
    workspace: Workspace,
    files: File[]
  ): Promise<string> {
    const timestamp = new Date().getTime();
    const sanitizedTitle = workspace.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const workspaceDir = `${this.EXPORT_DIR}/${sanitizedTitle}_${timestamp}`;

    // Create workspace directory
    await RNFS.mkdir(workspaceDir);

    // Write workspace metadata
    await RNFS.writeFile(
      `${workspaceDir}/workspace.json`,
      JSON.stringify(workspace, null, 2),
      'utf8'
    );

    // Write each file
    for (const file of files) {
      const filePath = `${workspaceDir}/${file.path}`;
      const dirPath = filePath.substring(0, filePath.lastIndexOf('/'));

      // Create directory if needed
      if (dirPath !== workspaceDir) {
        await RNFS.mkdir(dirPath, { recursive: true });
      }

      await RNFS.writeFile(filePath, file.content, 'utf8');
    }

    return workspaceDir;
  }

  /**
   * Get list of available exports
   */
  static async listExports(): Promise<
    Array<{ name: string; path: string; size: number; date: Date }>
  > {
    await this.ensureExportDirectory();

    const files = await RNFS.readDir(this.EXPORT_DIR);

    return files
      .filter((file) => file.isFile() && file.name.endsWith('.json'))
      .map((file) => ({
        name: file.name,
        path: file.path,
        size: file.size,
        date: new Date(file.mtime),
      }))
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  /**
   * Delete an export file
   */
  static async deleteExport(filepath: string): Promise<void> {
    await RNFS.unlink(filepath);
  }

  /**
   * Get export file size
   */
  static async getExportSize(filepath: string): Promise<number> {
    const stat = await RNFS.stat(filepath);
    return stat.size;
  }

  /**
   * Share export file
   */
  static async shareExport(filepath: string): Promise<void> {
    // This would integrate with React Native Share
    // For now, just return the path
    console.log('Share export:', filepath);
  }

  /**
   * Validate export file
   */
  static async validateExport(filepath: string): Promise<{
    valid: boolean;
    error?: string;
  }> {
    try {
      const content = await RNFS.readFile(filepath, 'utf8');
      const data = JSON.parse(content);

      if (!data.version || !data.workspace) {
        return { valid: false, error: 'Invalid export format' };
      }

      if (!this.isCompatibleVersion(data.version)) {
        return {
          valid: false,
          error: `Incompatible version: ${data.version}`,
        };
      }

      return { valid: true };
    } catch (error) {
      return { valid: false, error: (error as Error).message };
    }
  }

  // Private helper methods

  private static async ensureExportDirectory(): Promise<void> {
    const exists = await RNFS.exists(this.EXPORT_DIR);
    if (!exists) {
      await RNFS.mkdir(this.EXPORT_DIR);
    }
  }

  private static isCompatibleVersion(version: string): boolean {
    // Simple version check - in production, you'd want proper semver comparison
    return version === this.EXPORT_VERSION;
  }

  private static generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  /**
   * Format file size for display
   */
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }
}
