import RNFS from 'react-native-fs';

/**
 * Local VFS utilities for file management
 */

const BASE_DIR = RNFS.DocumentDirectoryPath;

export const FileSystem = {
  /**
   * Create a directory
   */
  async createDirectory(path: string): Promise<void> {
    const fullPath = `${BASE_DIR}/${path}`;
    await RNFS.mkdir(fullPath);
  },

  /**
   * Write content to a file
   */
  async writeFile(path: string, content: string): Promise<void> {
    const fullPath = `${BASE_DIR}/${path}`;
    await RNFS.writeFile(fullPath, content, 'utf8');
  },

  /**
   * Read content from a file
   */
  async readFile(path: string): Promise<string> {
    const fullPath = `${BASE_DIR}/${path}`;
    return await RNFS.readFile(fullPath, 'utf8');
  },

  /**
   * Delete a file
   */
  async deleteFile(path: string): Promise<void> {
    const fullPath = `${BASE_DIR}/${path}`;
    await RNFS.unlink(fullPath);
  },

  /**
   * Check if file exists
   */
  async exists(path: string): Promise<boolean> {
    const fullPath = `${BASE_DIR}/${path}`;
    return await RNFS.exists(fullPath);
  },

  /**
   * List files in directory
   */
  async listFiles(path: string): Promise<string[]> {
    const fullPath = `${BASE_DIR}/${path}`;
    return await RNFS.readDir(fullPath).then((results) =>
      results.map((item) => item.name)
    );
  },

  /**
   * Get file stats
   */
  async getStats(path: string): Promise<RNFS.StatResult> {
    const fullPath = `${BASE_DIR}/${path}`;
    return await RNFS.stat(fullPath);
  },

  /**
   * Copy file
   */
  async copyFile(fromPath: string, toPath: string): Promise<void> {
    const fullFromPath = `${BASE_DIR}/${fromPath}`;
    const fullToPath = `${BASE_DIR}/${toPath}`;
    await RNFS.copyFile(fullFromPath, fullToPath);
  },

  /**
   * Move file
   */
  async moveFile(fromPath: string, toPath: string): Promise<void> {
    const fullFromPath = `${BASE_DIR}/${fromPath}`;
    const fullToPath = `${BASE_DIR}/${toPath}`;
    await RNFS.moveFile(fullFromPath, fullToPath);
  },
};
