import React, { useState, useEffect, useRef } from 'react';
import { Store, Database, FileText, Upload, Download, CheckCircle, XCircle, Lock, LogIn, TrendingUp, DollarSign, ShoppingBag } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { CodeVerificationModal } from '../components/CodeVerificationModal';
import { useSettingsStore } from '../store/settingsStore';
import db from '../db/schema';
import { exportBackup, downloadBackup, importBackup, getBackupFileName, setBackupFileName, getBackupRestoreStatus, loadBackupFile } from '../utils/backup';
import { formatCurrency } from '../utils/format';

const DEFAULT_SETTINGS_CODE = 'swift26';
const STORED_SETTINGS_CODE_KEY = 'settingsCode';

function validateSettingsCode(code: string): boolean {
  return code.length >= 4 && /^[a-zA-Z0-9]+$/.test(code);
}

function getSettingsCode(): string {
  return localStorage.getItem(STORED_SETTINGS_CODE_KEY) || DEFAULT_SETTINGS_CODE;
}

function setSettingsCode(code: string): void {
  localStorage.setItem(STORED_SETTINGS_CODE_KEY, code);
}

type Period = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'all';

const periodOptions: { value: Period; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'all', label: 'All Time' },
];

function safeDate(val: any): Date {
  if (val instanceof Date) return val;
  if (typeof val === 'string' || typeof val === 'number') return new Date(val);
  return new Date();
}

function getPeriodRange(period: Period) {
  const now = new Date();
  switch (period) {
    case 'daily': {
      const start = new Date(now);
      start.setHours(0, 0, 0, 0);
      return { start, label: 'Today' };
    }
    case 'weekly': {
      const start = new Date(now);
      const day = start.getDay();
      const diff = start.getDate() - day + (day === 0 ? -6 : 1);
      start.setDate(diff);
      start.setHours(0, 0, 0, 0);
      return { start, label: 'This Week' };
    }
    case 'monthly': {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      return { start, label: 'This Month' };
    }
    case 'yearly': {
      const start = new Date(now.getFullYear(), 0, 1);
      return { start, label: 'This Year' };
    }
    case 'all':
      return { start: new Date(0), label: 'All Time' };
  }
}

export function Settings() {
  const [authenticated, setAuthenticated] = useState(false);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState(false);
  const [showClearDataConfirm, setShowClearDataConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [restoreStatus, setRestoreStatus] = useState<{ success: boolean; message: string; fileName: string; path?: string; time: string } | null>(null);
  const [backupFileName, setBackupFileNameState] = useState(getBackupFileName());
  const [productCount, setProductCount] = useState(0);
const [localStoreName, setLocalStoreName] = useState(useSettingsStore.getState().storeName);
  const [newSettingsCode, setNewSettingsCode] = useState('');
  const [codeChangeStatus, setCodeChangeStatus] = useState<{ success: boolean; message: string } | null>(null);

  // Revenue overview
  const [revenuePeriod, setRevenuePeriod] = useState<Period>('daily');
  const [revenue, setRevenue] = useState(0);
  const [revenueLabel, setRevenueLabel] = useState('Today');

  // Sales period stats
  const [salesPeriod, setSalesPeriod] = useState<Period>('daily');
  const [salesCount, setSalesCount] = useState(0);
  const [salesLabel, setSalesLabel] = useState('Today');

  useEffect(() => {
    if (!authenticated) return;
    async function load() {
      const products = await db.products.count();
      setProductCount(products);
      const status = getBackupRestoreStatus();
      setRestoreStatus(status);
      setBackupFileNameState(getBackupFileName());
      setLocalStoreName(useSettingsStore.getState().storeName);
    }
    load();
  }, [authenticated]);

  // Load revenue for selected period
  useEffect(() => {
    if (!authenticated) return;
    async function loadRevenue() {
      const { start, label } = getPeriodRange(revenuePeriod);
      setRevenueLabel(label);
      const sales = await db.sales
        .filter((s: any) => {
          const d = safeDate(s.createdAt);
          return d >= start;
        })
        .toArray();
      const total = sales.reduce((sum: number, s: any) => sum + s.grandTotal, 0);
      setRevenue(total);
    }
    loadRevenue();
  }, [authenticated, revenuePeriod]);

  // Load sales count for selected period
  useEffect(() => {
    if (!authenticated) return;
    async function loadSalesCount() {
      const { start, label } = getPeriodRange(salesPeriod);
      setSalesLabel(label);
      const count = await db.sales
        .filter((s: any) => {
          const d = safeDate(s.createdAt);
          return d >= start;
        })
        .count();
      setSalesCount(count);
    }
    loadSalesCount();
  }, [authenticated, salesPeriod]);

  const handleUnlock = () => {
    if (code === getSettingsCode()) {
      setAuthenticated(true);
      setCodeError(false);
    } else {
      setCodeError(true);
    }
  };

  const handleExport = async () => {
    const data = await exportBackup();
    downloadBackup(data);
  };

  const handleRestoreBackup = async () => {
    const result = await loadBackupFile(backupFileName);
    if (result.success && result.data) {
      await db.products.clear();
      await db.sales.clear();
      await db.customers.clear();
      for (const product of result.data.products) {
        await db.products.add(product);
      }
      for (const sale of result.data.sales) {
        await db.sales.add(sale);
      }
      for (const customer of result.data.customers) {
        await db.customers.add(customer);
      }
      const products = await db.products.count();
      setProductCount(products);
      setRestoreStatus({ success: true, message: 'Restored from app backup file successfully.', fileName: backupFileName, path: result.path, time: new Date().toISOString() });
      setImportStatus({ success: true, message: 'App backup restored successfully.' });
    } else {
      setRestoreStatus({ success: false, message: result.error || 'Failed to restore backup.', fileName: backupFileName, time: new Date().toISOString() });
      setImportStatus({ success: false, message: result.error || 'Failed to restore backup.' });
    }
  };

  const handleBackupFileNameChange = async (value: string) => {
    setBackupFileNameState(value);
    setBackupFileName(value);
    setImportStatus({ success: true, message: `Backup file name set to ${value}` });
  };

  const handleChangeSettingsCode = () => {
    const trimmed = newSettingsCode.trim();
    if (!validateSettingsCode(trimmed)) {
      setCodeChangeStatus({ success: false, message: 'Code must be at least 4 alphanumeric characters.' });
      return;
    }
    setSettingsCode(trimmed);
    setNewSettingsCode('');
    setCodeChangeStatus({ success: true, message: 'Security code updated successfully.' });
    setTimeout(() => setCodeChangeStatus(null), 3000);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await importBackup(file);
    setImportStatus(result);
    if (result.success) {
      const products = await db.products.count();
      setProductCount(products);
      // Refresh both cards
      const { start: rStart } = getPeriodRange(revenuePeriod);
      const revSales = await db.sales.filter((s: any) => safeDate(s.createdAt) >= rStart).toArray();
      setRevenue(revSales.reduce((sum: number, s: any) => sum + s.grandTotal, 0));
      const { start: sStart } = getPeriodRange(salesPeriod);
      const sc = await db.sales.filter((s: any) => safeDate(s.createdAt) >= sStart).count();
      setSalesCount(sc);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClearData = async () => {
    setShowClearDataConfirm(true);
  };

  const handleConfirmClearData = async () => {
    await db.products.clear();
    await db.sales.clear();
    await db.customers.clear();
    setProductCount(0);
    setSalesCount(0);
    setRevenue(0);
    setShowClearDataConfirm(false);
    setImportStatus({ success: true, message: 'All data cleared successfully.' });
  };

  // Show lock screen if not authenticated
  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto mt-16">
        <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-gray-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Settings Locked</h2>
            <p className="text-sm text-gray-500 mt-1">Enter the access code to proceed</p>
          </div>
          <div className="space-y-4">
<Input
               type="password"
               placeholder="Enter the default code 'swift26', or your custom code"
               value={code}
               onChange={(e) => { setCode(e.target.value); setCodeError(false); }}
               onKeyDown={(e) => { if (e.key === 'Enter') handleUnlock(); }}
               error={codeError ? 'Incorrect code. Try again.' : undefined}
             />
            <Button onClick={handleUnlock} className="w-full">
              <LogIn className="w-4 h-4 mr-2" /> Unlock Settings
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
        <Button variant="ghost" size="sm" onClick={() => setAuthenticated(false)}>
          <Lock className="w-4 h-4 mr-1" /> Lock
        </Button>
      </div>

      {/* Revenue Overview Card */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            Revenue Overview
          </h3>
        </div>
        <div className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-green-50">
              <DollarSign className="w-8 h-8 text-green-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <p className="text-sm text-gray-500">{revenueLabel}</p>
                <div className="w-32">
                  <Select
                    options={periodOptions}
                    value={revenuePeriod}
                    onChange={(e) => setRevenuePeriod(e.target.value as Period)}
                  />
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900 mt-1">{formatCurrency(revenue)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sales Stats Card */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-blue-600" />
            Sales Stats
          </h3>
        </div>
        <div className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-blue-50">
              <ShoppingBag className="w-8 h-8 text-blue-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <p className="text-sm text-gray-500">{salesLabel}</p>
                <div className="w-32">
                  <Select
                    options={periodOptions}
                    value={salesPeriod}
                    onChange={(e) => setSalesPeriod(e.target.value as Period)}
                  />
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {salesCount} sale{salesCount !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Backup & Restore */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-600" />
            Data Management
          </h3>
        </div>
        <div className="p-6 space-y-6">
          {/* Database Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-blue-700">{productCount}</p>
              <p className="text-sm text-blue-600">Products</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-green-700">{salesCount}</p>
              <p className="text-sm text-green-600">{salesLabel} Sales</p>
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700">App Backup File Name</label>
            <Input
              value={backupFileName}
              onChange={(e) => handleBackupFileNameChange(e.target.value)}
              placeholder="similolu-backup.json"
              className="mt-2"
            />
            <p className="mt-2 text-xs text-gray-500">This filename is saved in app storage and used for silent backup restore.</p>
          </div>
          {restoreStatus && (
            <div className={`mt-4 rounded-lg p-4 text-sm ${restoreStatus.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              <p className="font-semibold">Restore Status</p>
              <p>{restoreStatus.message}</p>
              <p className="mt-1 text-xs text-gray-500">File: {restoreStatus.fileName}</p>
              {restoreStatus.path && <p className="text-xs text-gray-500">Path: {restoreStatus.path}</p>}
              <p className="text-xs text-gray-500">Time: {new Date(restoreStatus.time).toLocaleString()}</p>
            </div>
          )}

          {/* Data Safety Info */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
            <p className="font-medium mb-1">🛡️ Data Safety</p>
            <ul className="list-disc list-inside space-y-1 text-amber-700">
              <li><strong>Every sale</strong> is saved as a separate record — nothing is ever overwritten</li>
              <li><strong>Auto-backup:</strong> Each sale also saves to localStorage as fallback</li>
              <li><strong>Export:</strong> Download a JSON file of all data to keep on your computer</li>
              <li><strong>Import:</strong> Restore data from a previously exported backup file</li>
            </ul>
          </div>

          {/* Import Status */}
          {importStatus && (
            <div className={`flex items-center gap-2 p-3 rounded-lg text-sm ${importStatus.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {importStatus.success ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
              {importStatus.message}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" /> Export Backup
            </Button>
            <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
              <Upload className="w-4 h-4 mr-2" /> Import Backup
            </Button>
            <Button variant="outline" onClick={handleRestoreBackup}>
              <FileText className="w-4 h-4 mr-2" /> Restore App Backup
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
            <Button variant="danger" onClick={handleClearData}>
              <Database className="w-4 h-4 mr-2" /> Clear All Data
            </Button>
          </div>
        </div>
      </div>

      {/* Store Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-50">
            <Store className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Store Info</h3>
            <p className="text-sm text-gray-500">Similolu v1.0.0</p>
          </div>
        </div>

<div>
           <label className="block text-sm font-medium text-gray-700 mb-2">Store Name</label>
           <Input
             type="text"
             value={localStoreName}
             onChange={(e) => {
               const value = e.target.value.slice(0, 100);
               if (value.trim()) {
                 setLocalStoreName(value);
                 useSettingsStore.getState().setStoreName(value);
               }
             }}
             placeholder="Enter your store name"
             maxLength={100}
             className="w-full"
           />
           <p className="mt-2 text-xs text-gray-500">This name appears in the header and on receipts.</p>
         </div>

         <p className="text-sm text-gray-600">
           Each sale is stored as an individual permanent record. Stock quantities are updated live.
           Use Export to keep permanent backups on your computer.
           All prices are in Nigerian Naira (₦).
         </p>

         <div className="pt-4 border-t border-gray-200">
           <label className="block text-sm font-medium text-gray-700 mb-2">Security Code</label>
           <Input
             type="password"
             placeholder="Enter new code (min 4 alphanumeric chars)"
             value={newSettingsCode}
             onChange={(e) => setNewSettingsCode(e.target.value)}
             className="w-full"
           />
           <div className="flex gap-2 mt-3">
             <Button size="sm" onClick={handleChangeSettingsCode} disabled={!validateSettingsCode(newSettingsCode)}>
               Update Code
             </Button>
             <Button size="sm" variant="ghost" onClick={() => setNewSettingsCode('')}>
               Cancel
             </Button>
           </div>
           {codeChangeStatus && (
             <p className={`mt-2 text-xs ${codeChangeStatus.success ? 'text-green-600' : 'text-red-600'}`}>
               {codeChangeStatus.message}
             </p>
           )}
         </div>
       </div>

      {/* Code Verification Modal for Clear Data */}
<CodeVerificationModal
         isOpen={showClearDataConfirm}
         title="Clear All Data"
         message="This action cannot be undone. All products, sales, and customers will be permanently deleted. Enter the security code to confirm."
         requiredCode={getSettingsCode()}
         onConfirm={handleConfirmClearData}
         onCancel={() => setShowClearDataConfirm(false)}
       />
    </div>
  );
}