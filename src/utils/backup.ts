import db from '../db/schema';
import type { Product, Sale, Customer } from '../db/schema';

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
  a.download = `similolu-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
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
  } catch (err) {
    console.error('Auto-backup failed:', err);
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
      return true;
    }
    return false;
  } catch (err) {
    console.error('Failed to restore from localStorage:', err);
    return false;
  }
}