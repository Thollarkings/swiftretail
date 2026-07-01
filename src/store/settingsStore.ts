import { create } from 'zustand';

const DEFAULT_STORE_NAME = 'Please add your business name in the settings page';

interface SettingsState {
  storeName: string;
  setStoreName: (name: string) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  storeName: localStorage.getItem('storeName') || DEFAULT_STORE_NAME,
  setStoreName: (name: string) => {
    const trimmed = name.trim();
    if (trimmed) {
      localStorage.setItem('storeName', trimmed);
      set({ storeName: trimmed });
    }
  },
}));