import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { File } from '@types/index';
import { database, FileModel } from '@database/index';

interface EditorState {
  files: File[];
  openFiles: File[];
  activeFile: File | null;
  loading: boolean;
  error: string | null;
  fetchFiles: (workspaceId: string) => Promise<void>;
  createFile: (workspaceId: string, name: string, path: string, language: string) => Promise<void>;
  updateFile: (id: string, content: string) => Promise<void>;
  deleteFile: (id: string) => Promise<void>;
  openFile: (file: File) => void;
  closeFile: (fileId: string) => void;
  setActiveFile: (file: File | null) => void;
}

export const useEditorStore = create<EditorState>()(
  immer((set, get) => ({
    files: [],
    openFiles: [],
    activeFile: null,
    loading: false,
    error: null,

    fetchFiles: async (workspaceId: string) => {
      set({ loading: true, error: null });
      try {
        const filesCollection = database.get<FileModel>('files');
        const fileModels = await filesCollection
          .query()
          .where('workspace_id', workspaceId)
          .fetch();
        const files = fileModels.map((model) => ({
          id: model.id,
          workspaceId: model.workspaceId,
          name: model.name,
          path: model.path,
          content: model.content,
          language: model.language,
          size: model.size,
          createdAt: model.createdAt,
          updatedAt: model.updatedAt,
        }));
        set({ files, loading: false });
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    createFile: async (workspaceId, name, path, language) => {
      set({ loading: true, error: null });
      try {
        await database.write(async () => {
          const filesCollection = database.get<FileModel>('files');
          await filesCollection.create((file) => {
            file.workspaceId = workspaceId;
            file.name = name;
            file.path = path;
            file.content = '';
            file.language = language;
            file.size = 0;
          });
        });
        await get().fetchFiles(workspaceId);
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    updateFile: async (id, content) => {
      set({ loading: true, error: null });
      try {
        await database.write(async () => {
          const file = await database.get<FileModel>('files').find(id);
          await file.update((f) => {
            f.content = content;
            f.size = content.length;
          });
        });
        const state = get();
        if (state.activeFile?.id === id) {
          await state.fetchFiles(state.activeFile.workspaceId);
        }
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    deleteFile: async (id) => {
      set({ loading: true, error: null });
      try {
        const file = get().files.find((f) => f.id === id);
        if (!file) return;

        await database.write(async () => {
          const fileModel = await database.get<FileModel>('files').find(id);
          await fileModel.markAsDeleted();
        });

        await get().fetchFiles(file.workspaceId);
        set((state) => {
          state.openFiles = state.openFiles.filter((f) => f.id !== id);
          if (state.activeFile?.id === id) {
            state.activeFile = state.openFiles[0] || null;
          }
        });
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    openFile: (file) => {
      set((state) => {
        if (!state.openFiles.find((f) => f.id === file.id)) {
          state.openFiles.push(file);
        }
        state.activeFile = file;
      });
    },

    closeFile: (fileId) => {
      set((state) => {
        const index = state.openFiles.findIndex((f) => f.id === fileId);
        if (index !== -1) {
          state.openFiles.splice(index, 1);
          if (state.activeFile?.id === fileId) {
            state.activeFile = state.openFiles[0] || null;
          }
        }
      });
    },

    setActiveFile: (file) => {
      set({ activeFile: file });
    },
  }))
);
