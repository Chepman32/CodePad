import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { Snippet } from '@types/index';
import { database, SnippetModel } from '@database/index';

interface SnippetState {
  snippets: Snippet[];
  loading: boolean;
  error: string | null;

  // Actions
  fetchSnippets: () => Promise<void>;
  createSnippet: (
    title: string,
    code: string,
    language: string,
    tags: string[]
  ) => Promise<void>;
  updateSnippet: (
    id: string,
    updates: Partial<Omit<Snippet, 'id' | 'createdAt' | 'updatedAt'>>
  ) => Promise<void>;
  deleteSnippet: (id: string) => Promise<void>;
  searchSnippets: (query: string) => Snippet[];
  getSnippetsByLanguage: (language: string) => Snippet[];
  getSnippetsByTag: (tag: string) => Snippet[];
}

export const useSnippetStore = create<SnippetState>()(
  immer((set, get) => ({
    snippets: [],
    loading: false,
    error: null,

    fetchSnippets: async () => {
      set({ loading: true, error: null });
      try {
        const snippetsCollection = database.get<SnippetModel>('snippets');
        const snippetModels = await snippetsCollection.query().fetch();

        const snippets = snippetModels.map((model) => ({
          id: model.id,
          title: model.title,
          code: model.code,
          language: model.language,
          tags: model.tags,
          createdAt: model.createdAt,
          updatedAt: model.updatedAt,
        }));

        // Sort by updated date, most recent first
        snippets.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

        set({ snippets, loading: false });
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    createSnippet: async (title, code, language, tags) => {
      set({ loading: true, error: null });
      try {
        await database.write(async () => {
          const snippetsCollection = database.get<SnippetModel>('snippets');
          await snippetsCollection.create((snippet) => {
            snippet.title = title;
            snippet.code = code;
            snippet.language = language;
            snippet.tagsJson = JSON.stringify(tags);
          });
        });

        await get().fetchSnippets();
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    updateSnippet: async (id, updates) => {
      set({ loading: true, error: null });
      try {
        await database.write(async () => {
          const snippet = await database.get<SnippetModel>('snippets').find(id);
          await snippet.update((s) => {
            if (updates.title !== undefined) s.title = updates.title;
            if (updates.code !== undefined) s.code = updates.code;
            if (updates.language !== undefined) s.language = updates.language;
            if (updates.tags !== undefined)
              s.tagsJson = JSON.stringify(updates.tags);
          });
        });

        await get().fetchSnippets();
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    deleteSnippet: async (id) => {
      set({ loading: true, error: null });
      try {
        await database.write(async () => {
          const snippet = await database.get<SnippetModel>('snippets').find(id);
          await snippet.markAsDeleted();
        });

        await get().fetchSnippets();
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    searchSnippets: (query: string) => {
      const lowerQuery = query.toLowerCase();
      return get().snippets.filter(
        (snippet) =>
          snippet.title.toLowerCase().includes(lowerQuery) ||
          snippet.code.toLowerCase().includes(lowerQuery) ||
          snippet.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
      );
    },

    getSnippetsByLanguage: (language: string) => {
      return get().snippets.filter((snippet) => snippet.language === language);
    },

    getSnippetsByTag: (tag: string) => {
      return get().snippets.filter((snippet) => snippet.tags.includes(tag));
    },
  }))
);
