import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import fs from 'fs/promises';

function getAppDir() {
  return app.isPackaged ? process.resourcesPath : app.getAppPath();
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(getAppDir(), '..', 'preload.js'),
    },
  });

  win.loadFile(path.join(getAppDir(), '..', 'dist', 'index.html'));
  win.removeMenu();
}

app.whenReady().then(() => {
  ipcMain.handle('save-backup-json', async (event, data, fileName = 'swiftretail-backup.json') => {
    try {
      const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9-_\.]/g, '_') || 'swiftretail-backup.json';
      const savePath = path.join(process.cwd(), sanitizedFileName);
      await fs.writeFile(savePath, JSON.stringify(data, null, 2), 'utf8');
      return { success: true, path: savePath };
    } catch (error) {
      console.error('Failed to save backup JSON:', error);
      return { success: false, error: String(error) };
    }
  });

  ipcMain.handle('load-backup-json', async (event, fileName = 'swiftretail-backup.json') => {
    try {
      const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9-_\.]/g, '_') || 'swiftretail-backup.json';
      const savePath = path.join(process.cwd(), sanitizedFileName);
      const raw = await fs.readFile(savePath, 'utf8');
      return { success: true, data: JSON.parse(raw), path: savePath };
    } catch (error) {
      console.error('Failed to load backup JSON:', error);
      return { success: false, error: String(error) };
    }
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
