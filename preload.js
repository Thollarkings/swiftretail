import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  saveBackup: async (data, fileName) => ipcRenderer.invoke('save-backup-json', data, fileName),
  loadBackup: async (fileName) => ipcRenderer.invoke('load-backup-json', fileName),
});
