import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import db from './db/schema'
import { seedDatabase } from './db/mockData'
import { restoreFromLocalStorage, autoSaveToLocalStorage } from './utils/backup'

async function initializeApp() {
  // First try to restore from localStorage backup (in case IndexedDB was cleared)
  const restored = await restoreFromLocalStorage();

  // If nothing was restored, seed mock data
  if (!restored) {
    await seedDatabase(db);
  }

  // Also save a backup to localStorage immediately
  await autoSaveToLocalStorage();
}

initializeApp();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)