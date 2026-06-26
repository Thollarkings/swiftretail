export interface ElectronAPI {
  saveBackup: (data: unknown, fileName?: string) => Promise<{ success: boolean; path?: string; error?: string }>;
  loadBackup: (fileName?: string) => Promise<{ success: boolean; data?: unknown; error?: string }>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};
