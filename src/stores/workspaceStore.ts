import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { Workspace } from '@types/index';
import { database, WorkspaceModel } from '@database/index';

interface WorkspaceState {
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  loading: boolean;
  error: string | null;
  fetchWorkspaces: () => Promise<void>;
  createWorkspace: (title: string, description?: string) => Promise<void>;
  updateWorkspace: (id: string, updates: Partial<Workspace>) => Promise<void>;
  deleteWorkspace: (id: string) => Promise<void>;
  setCurrentWorkspace: (workspace: Workspace | null) => void;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  immer((set, get) => ({
    workspaces: [],
    currentWorkspace: null,
    loading: false,
    error: null,

    fetchWorkspaces: async () => {
      set({ loading: true, error: null });
      try {
        const workspacesCollection = database.get<WorkspaceModel>('workspaces');
        const workspaceModels = await workspacesCollection.query().fetch();
        const workspaces = workspaceModels.map((model) => ({
          id: model.id,
          title: model.title,
          description: model.description,
          createdAt: model.createdAt,
          updatedAt: model.updatedAt,
          offline: model.offline,
        }));
        set({ workspaces, loading: false });
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    createWorkspace: async (title, description) => {
      set({ loading: true, error: null });
      try {
        await database.write(async () => {
          const workspacesCollection = database.get<WorkspaceModel>('workspaces');
          await workspacesCollection.create((workspace) => {
            workspace.title = title;
            workspace.description = description;
            workspace.offline = true;
          });
        });
        await get().fetchWorkspaces();
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    updateWorkspace: async (id, updates) => {
      set({ loading: true, error: null });
      try {
        await database.write(async () => {
          const workspace = await database.get<WorkspaceModel>('workspaces').find(id);
          await workspace.update((w) => {
            if (updates.title) w.title = updates.title;
            if (updates.description !== undefined) w.description = updates.description;
          });
        });
        await get().fetchWorkspaces();
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    deleteWorkspace: async (id) => {
      set({ loading: true, error: null });
      try {
        await database.write(async () => {
          const workspace = await database.get<WorkspaceModel>('workspaces').find(id);
          await workspace.markAsDeleted();
        });
        await get().fetchWorkspaces();
        if (get().currentWorkspace?.id === id) {
          set({ currentWorkspace: null });
        }
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    setCurrentWorkspace: (workspace) => {
      set({ currentWorkspace: workspace });
    },
  }))
);
