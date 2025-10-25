import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { AppSettings } from '@types/index';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SettingsState extends AppSettings {
  loading: boolean;
  error: string | null;
  loadSettings: () => Promise<void>;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => Promise<void>;
  resetSettings: () => Promise<void>;
}

const defaultSettings: AppSettings = {
  theme: 'auto',
  fontSize: 14,
  tabSize: 2,
  autoSave: true,
  lineNumbers: true,
  minimap: true,
  wordWrap: false,
  syntaxHighlighting: true,
};

const STORAGE_KEY = '@codepad_settings';

export const useSettingsStore = create<SettingsState>()(
  immer((set, get) => ({
    ...defaultSettings,
    loading: false,
    error: null,

    loadSettings: async () => {
      set({ loading: true, error: null });
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const settings = JSON.parse(stored);
          set({ ...settings, loading: false });
        } else {
          set({ loading: false });
        }
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    updateSetting: async (key, value) => {
      set({ loading: true, error: null });
      try {
        set((state) => {
          (state as any)[key] = value;
          state.loading = false;
        });

        const settings = {
          theme: get().theme,
          fontSize: get().fontSize,
          tabSize: get().tabSize,
          autoSave: get().autoSave,
          lineNumbers: get().lineNumbers,
          minimap: get().minimap,
          wordWrap: get().wordWrap,
          syntaxHighlighting: get().syntaxHighlighting,
        };

        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },

    resetSettings: async () => {
      set({ loading: true, error: null });
      try {
        await AsyncStorage.removeItem(STORAGE_KEY);
        set({ ...defaultSettings, loading: false });
      } catch (error) {
        set({ error: (error as Error).message, loading: false });
      }
    },
  }))
);
