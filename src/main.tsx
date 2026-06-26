import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import db from './db/schema'
import { seedDatabase } from './db/mockData'
import { restoreFromLocalStorage, autoSaveToLocalStorage, loadBackupFile, getBackupFileName, setBackupRestoreStatus } from './utils/backup'

async function initializeApp() {
  // First try to restore from localStorage backup (in case IndexedDB was cleared)
  let restored = await restoreFromLocalStorage();
  let restoreStatus: { success: boolean; message: string; fileName: string; path?: string; time: string } = {
    success: false,
    message: 'No restore attempted',
    fileName: getBackupFileName(),
    time: new Date().toISOString(),
  };

  if (restored) {
    restoreStatus = { success: true, message: 'Restored from localStorage backup', fileName: getBackupFileName(), time: new Date().toISOString() };
  }

  // If nothing was restored and we're in Electron, try the app-local backup file.
  if (!restored && typeof window !== 'undefined' && 'electronAPI' in window) {
    const result = await loadBackupFile();
    if (result.success && result.data) {
      const count = await db.products.count();
      if (count === 0 && result.data.products.length > 0) {
        for (const product of result.data.products) {
          await db.products.add(product);
        }
        for (const sale of result.data.sales) {
          await db.sales.add(sale);
        }
        for (const customer of result.data.customers) {
          await db.customers.add(customer);
        }
        restored = true;
        restoreStatus = { success: true, message: 'Restored from app backup JSON', fileName: getBackupFileName(), path: result.path, time: new Date().toISOString() };
        console.log('Restored from Electron backup JSON');
      }
    } else if (result.error) {
      restoreStatus = { success: false, message: `Failed to restore from app backup: ${result.error}`, fileName: getBackupFileName(), time: new Date().toISOString() };
    }
  }

  // If nothing was restored, seed mock data
  if (!restored) {
    await seedDatabase(db);
    if (!restoreStatus.success) {
      restoreStatus = { success: false, message: 'No backup restore found; seeded default data.', fileName: getBackupFileName(), time: new Date().toISOString() };
    }
  }

  // Also save a backup to localStorage immediately
  await autoSaveToLocalStorage();
  setBackupRestoreStatus(restoreStatus);
}

initializeApp();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)