import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { Commit, File, FileChange } from '@types/index';
import { database, CommitModel, FileModel } from '@database/index';
import { CodeSearch } from '@utils/search';

interface FileSnapshot {
  fileId: string;
  fileName: string;
  content: string;
}

interface GitState {
  commits: Commit[];
  currentCommit: Commit | null;
  workingFiles: Map<string, string>; // fileId -> last committed content
  loading: boolean;
  error: string | null;

  // Actions
  fetchCommits: (workspaceId: string) => Promise<void>;
  createCommit: (
    workspaceId: string,
    message: string,
    author: string,
    files: File[]
  ) => Promise<void>;
  getCommitDiff: (commitId: string) => Promise<FileChange[]>;
  getFileDiff: (fileId: string, oldContent: string, newContent: string) => string;
  restoreCommit: (commitId: string, workspaceId: string) => Promise<void>;
  initWorkspace: (workspaceId: string, files: File[]) => void;
}

export const useGitStore = create<GitState>()(
  immer((set, get) => ({
    commits: [],
    currentCommit: null,
    workingFiles: new Map(),
    loading: false,
    error: null,

    fetchCommits: async (workspaceId: string) => {
      set({ loading: true, error: null });
      try {
        const commitsCollection = database.get<CommitModel>('commits');
        const commitModels = await commitsCollection
          .query()
          .where('workspace_id', workspaceId)
          .fetch();

        const commits = commitModels.map((model) => ({
          id: model.id,
          workspaceId: model.workspaceId,
          message: model.message,
          author: model.author,
          timestamp: model.timestamp,
          changes: model.changes,
        }));

        // Sort by timestamp, most recent first
        commits.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

        set({ commits, loading: false });
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    createCommit: async (workspaceId, message, author, files) => {
      set({ loading: true, error: null });
      try {
        const changes: FileChange[] = [];
        const state = get();

        // Calculate changes for each file
        for (const file of files) {
          const lastCommittedContent = state.workingFiles.get(file.id) || '';

          if (!lastCommittedContent && file.content) {
            // New file
            changes.push({
              fileId: file.id,
              fileName: file.name,
              type: 'added',
              diff: get().getFileDiff('', '', file.content),
            });
          } else if (lastCommittedContent !== file.content) {
            // Modified file
            changes.push({
              fileId: file.id,
              fileName: file.name,
              type: 'modified',
              diff: get().getFileDiff(file.id, lastCommittedContent, file.content),
            });
          }
        }

        // Check for deleted files
        state.workingFiles.forEach((content, fileId) => {
          if (!files.find((f) => f.id === fileId)) {
            const fileName = 'deleted-file'; // Would need to store file names
            changes.push({
              fileId,
              fileName,
              type: 'deleted',
              diff: get().getFileDiff(fileId, content, ''),
            });
          }
        });

        if (changes.length === 0) {
          set({ error: 'No changes to commit', loading: false });
          return;
        }

        // Create commit in database
        await database.write(async () => {
          const commitsCollection = database.get<CommitModel>('commits');
          await commitsCollection.create((commit) => {
            commit.workspaceId = workspaceId;
            commit.message = message;
            commit.author = author;
            commit.changesJson = JSON.stringify(changes);
          });
        });

        // Update working files snapshot
        set((state) => {
          files.forEach((file) => {
            state.workingFiles.set(file.id, file.content);
          });
        });

        // Refresh commits
        await get().fetchCommits(workspaceId);
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    getCommitDiff: async (commitId: string) => {
      try {
        const commit = await database.get<CommitModel>('commits').find(commitId);
        return commit.changes;
      } catch (error) {
        console.error('Error getting commit diff:', error);
        return [];
      }
    },

    getFileDiff: (fileId: string, oldContent: string, newContent: string) => {
      // Simple unified diff format
      const oldLines = oldContent.split('\n');
      const newLines = newContent.split('\n');

      const diff: string[] = [];
      let i = 0;
      let j = 0;

      while (i < oldLines.length || j < newLines.length) {
        if (i >= oldLines.length) {
          // Added lines at end
          diff.push(`+ ${newLines[j]}`);
          j++;
        } else if (j >= newLines.length) {
          // Removed lines at end
          diff.push(`- ${oldLines[i]}`);
          i++;
        } else if (oldLines[i] === newLines[j]) {
          // Unchanged line
          diff.push(`  ${oldLines[i]}`);
          i++;
          j++;
        } else {
          // Changed line
          diff.push(`- ${oldLines[i]}`);
          diff.push(`+ ${newLines[j]}`);
          i++;
          j++;
        }
      }

      return diff.join('\n');
    },

    restoreCommit: async (commitId: string, workspaceId: string) => {
      set({ loading: true, error: null });
      try {
        const commit = await database.get<CommitModel>('commits').find(commitId);

        // This would restore files to the state at this commit
        // For a full implementation, you'd need to:
        // 1. Store full file snapshots or apply diffs in reverse
        // 2. Update all files in the workspace
        // 3. Update the working files map

        console.log('Restore commit:', commit.message);
        set({ currentCommit: {
          id: commit.id,
          workspaceId: commit.workspaceId,
          message: commit.message,
          author: commit.author,
          timestamp: commit.timestamp,
          changes: commit.changes,
        }, loading: false });
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    initWorkspace: (workspaceId: string, files: File[]) => {
      set((state) => {
        state.workingFiles.clear();
        files.forEach((file) => {
          state.workingFiles.set(file.id, file.content);
        });
      });
    },
  }))
);
