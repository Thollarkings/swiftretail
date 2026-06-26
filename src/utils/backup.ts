import db from '../db/schema';
import type { Product, Sale, Customer } from '../db/schema';
import { toast } from '../store/toastStore';

export interface BackupData {
  version: string;
  exportedAt: string;
  products: Product[];
  sales: Sale[];
  customers: Customer[];
}

// Convert ISO date strings back to Date objects
function reviveDates(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(obj)) {
    return new Date(obj);
  }
  if (Array.isArray(obj)) {
    return obj.map(reviveDates);
  }
  if (typeof obj === 'object') {
    const result: any = {};
    for (const key of Object.keys(obj)) {
      result[key] = reviveDates(obj[key]);
    }
    return result;
  }
  return obj;
}

export async function exportBackup(): Promise<BackupData> {
  const products = await db.products.toArray();
  const sales = await db.sales.toArray();
  const customers = await db.customers.toArray();
  return {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    products,
    sales,
    customers,
  };
}

export function downloadBackup(data: BackupData) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `swiftretail-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function getBackupFileName(): string {
  return localStorage.getItem('backupFileName') || 'swiftretail-backup.json';
}

export function setBackupFileName(fileName: string) {
  localStorage.setItem('backupFileName', fileName);
}

export function getBackupRestoreStatus(): { success: boolean; message: string; fileName: string; path?: string; time: string } | null {
  const raw = localStorage.getItem('backupRestoreStatus');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setBackupRestoreStatus(status: { success: boolean; message: string; fileName: string; path?: string; time: string }) {
  localStorage.setItem('backupRestoreStatus', JSON.stringify(status));
}

export async function saveBackupFile(data: BackupData, fileName?: string) {
  try {
    const effectiveName = fileName || getBackupFileName();
    if (typeof window !== 'undefined' && 'electronAPI' in window) {
      const api = window.electronAPI;
      if (api && typeof api.saveBackup === 'function') {
        return await api.saveBackup(data, effectiveName);
      }
    }
    return { success: false, error: 'Electron API not available' };
  } catch (error) {
    console.error('Silent backup save failed:', error);
    return { success: false, error: String(error) };
  }
}

export async function loadBackupFile(fileName?: string): Promise<{ success: boolean; data?: BackupData; error?: string; path?: string }> {
  try {
    const effectiveName = fileName || getBackupFileName();
    if (typeof window !== 'undefined' && 'electronAPI' in window) {
      const api = window.electronAPI;
      if (api && typeof api.loadBackup === 'function') {
        const res = await api.loadBackup(effectiveName);
        if (res && res.success && res.data) {
          return { success: true, data: res.data as BackupData, path: (res as any).path };
        }
        return { success: false, error: res?.error || 'No data' };
      }
    }
    return { success: false, error: 'Electron API not available' };
  } catch (error) {
    console.error('Silent backup load failed:', error);
    return { success: false, error: String(error) };
  }
}

export async function importBackup(file: File): Promise<{ success: boolean; message: string }> {
  try {
    const text = await file.text();
    const data: BackupData = JSON.parse(text);

    if (!data.products || !Array.isArray(data.products)) {
      return { success: false, message: 'Invalid backup file: missing products array.' };
    }

    // Revive date strings back to Date objects
    const products = reviveDates(data.products) as Product[];
    const sales = reviveDates(data.sales) as Sale[];
    const customers = reviveDates(data.customers) as Customer[];

    // Clear existing data and import
    await db.products.clear();
    await db.sales.clear();
    await db.customers.clear();

    for (const product of products) {
      await db.products.add(product);
    }
    for (const sale of sales) {
      await db.sales.add(sale);
    }
    for (const customer of customers) {
      await db.customers.add(customer);
    }

    return { success: true, message: `Imported ${products.length} products, ${sales.length} sales, ${customers.length} customers.` };
  } catch (err) {
    return { success: false, message: 'Failed to import backup: invalid file format.' };
  }
}

// Auto-save to localStorage as fallback persistence
const LS_KEY = 'swiftretail_backup';

export async function autoSaveToLocalStorage() {
  try {
    const data = await exportBackup();
    localStorage.setItem(LS_KEY, JSON.stringify(data));
    console.log('Auto-backup saved to localStorage');
    
    // Also save to file in Electron for portability
    if (typeof window !== 'undefined' && 'electronAPI' in window) {
      try {
        const result = await saveBackupFile(data, 'swiftretail-backup.json');
        if (result.success) {
          console.log(`Auto-backup saved to file: ${result.path}`);
        }
      } catch (e) {
        console.warn('File backup failed (localStorage backup still available):', e);
      }
    }
    
    toast.success('Auto-backup saved successfully');
  } catch (err) {
    console.error('Auto-backup failed:', err);
    toast.error('Auto-backup failed');
  }
}

export async function restoreFromLocalStorage(): Promise<boolean> {
  try {
    const saved = localStorage.getItem(LS_KEY);
    if (!saved) return false;

    const raw: BackupData = JSON.parse(saved);
    const data = reviveDates(raw) as BackupData;
    const count = await db.products.count();

    // Only restore if IndexedDB is empty
    if (count === 0 && data.products.length > 0) {
      for (const product of data.products) {
        await db.products.add(product);
      }
      for (const sale of data.sales) {
        await db.sales.add(sale);
      }
      for (const customer of data.customers) {
        await db.customers.add(customer);
      }
      console.log('Restored from localStorage backup');
      toast.success('Data restored from backup');
      return true;
    }
    return false;
  } catch (err) {
    console.error('Failed to restore from localStorage:', err);
    toast.error('Failed to restore from backup');
    return false;
  }
}

// Enhanced Backup System Features

// Backup validation
export async function validateBackup(data: BackupData): Promise<{ isValid: boolean; errors: string[] }> {
  const errors: string[] = [];
  
  // Check version
  if (!data.version || data.version !== '1.0.0') {
    errors.push('Invalid backup version');
  }
  
  // Check required arrays
  if (!Array.isArray(data.products)) {
    errors.push('Missing or invalid products array');
  }
  if (!Array.isArray(data.sales)) {
    errors.push('Missing or invalid sales array');
  }
  if (!Array.isArray(data.customers)) {
    errors.push('Missing or invalid customers array');
  }
  
  // Check timestamp
  if (!data.exportedAt || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(data.exportedAt)) {
    errors.push('Invalid or missing export timestamp');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

// Scheduled backup system
let backupInterval: ReturnType<typeof setInterval> | null = null;
const BACKUP_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

export function startScheduledBackups() {
  if (backupInterval) {
    clearInterval(backupInterval);
  }
  
  backupInterval = setInterval(async () => {
    try {
      await autoSaveToLocalStorage();
      console.log('Scheduled backup completed');
    } catch (error) {
      console.error('Scheduled backup failed:', error);
    }
  }, BACKUP_INTERVAL_MS);
  
  // Also run immediately on start
  autoSaveToLocalStorage().catch(console.error);
}

export function stopScheduledBackups() {
  if (backupInterval) {
    clearInterval(backupInterval);
    backupInterval = null;
  }
}

// Backup rotation - keep only last N backups
const MAX_BACKUPS = 5;
export async function rotateBackups() {
  try {
    const keys = Object.keys(localStorage);
    const backupKeys = keys.filter(key => key.startsWith('swiftretail_backup_') && key !== LS_KEY);
    
    if (backupKeys.length > MAX_BACKUPS) {
      // Sort by timestamp (oldest first)
      backupKeys.sort((a, b) => {
        const timeA = parseInt(a.split('_').pop() || '0');
        const timeB = parseInt(b.split('_').pop() || '0');
        return timeA - timeB;
      });
      
      // Remove oldest backups
      const toRemove = backupKeys.slice(0, backupKeys.length - MAX_BACKUPS);
      for (const key of toRemove) {
        localStorage.removeItem(key);
        console.log(`Removed old backup: ${key}`);
      }
    }
  } catch (error) {
    console.error('Backup rotation failed:', error);
  }
}

// Enhanced auto-save with rotation
export async function enhancedAutoSave() {
  try {
    const data = await exportBackup();
    const timestamp = Date.now();
    const lsKey = `swiftretail_backup_${timestamp}`;
    
    localStorage.setItem(lsKey, JSON.stringify(data));
    console.log(`Enhanced auto-backup saved: ${lsKey}`);
    
    // Also save to file in Electron for portability
    if (typeof window !== 'undefined' && 'electronAPI' in window) {
      try {
        const result = await saveBackupFile(data, `swiftretail-backup-${timestamp}.json`);
        if (result.success) {
          console.log(`Enhanced backup saved to file: ${result.path}`);
        }
      } catch (e) {
        console.warn('File backup failed (localStorage backup still available):', e);
      }
    }
    
    // Rotate backups
    await rotateBackups();
    
    toast.success('Backup saved successfully');
  } catch (err) {
    console.error('Enhanced auto-backup failed:', err);
    toast.error('Backup failed');
  }
}

// Start enhanced backup system on app initialization
export function initializeBackupSystem() {
  // Start scheduled backups
  startScheduledBackups();
  
  // Try to restore from backup on startup if DB is empty
  restoreFromLocalStorage().then(restored => {
    if (!restored) {
      console.log('No backup to restore or DB already has data');
    }
  }).catch(console.error);
}