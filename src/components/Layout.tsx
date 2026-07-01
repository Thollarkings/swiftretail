import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  Store,
  ScanLine,
} from 'lucide-react';
import { ToastContainer } from './ui/Toast';
import { useSettingsStore } from '../store/settingsStore';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/pos', icon: ShoppingCart, label: 'POS' },
  { to: '/inventory', icon: Package, label: 'Inventory' },
  { to: '/inventory/scan', icon: ScanLine, label: 'Update Inventory' },
  { to: '/sales', icon: FileText, label: 'Sales' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const storeName = useSettingsStore(state => state.storeName);

  return (
    <div className="flex h-screen bg-primary">
      {/* Global toast notifications */}
      <ToastContainer />

      {/* Sidebar */}
      <aside
        className={`${
          collapsed ? 'w-16' : 'w-64'
        } flex flex-col bg-primary border-r border-primary-200 dark:border-primary-700 transition-all duration-300 no-print shadow-sm`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 h-16 border-b border-primary-200 dark:border-primary-700">
          <div className="p-2 rounded-lg bg-accent-500 flex-shrink-0">
            <Store className="w-6 h-6 text-white" />
          </div>
          {!collapsed && (
            <span className="text-lg font-bold bg-gradient-to-r from-primary-900 to-accent-600 dark:from-primary-50 dark:to-accent-400 bg-clip-text text-transparent whitespace-nowrap">
              SwiftRetail
            </span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
className={({ isActive }) => {
                const classes = [
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-accent-500 text-white shadow-md'
                    : 'text-primary-600 dark:text-primary-300 hover:bg-primary-700 hover:text-primary-900 dark:hover:text-primary-50'
                ];
                return classes.join(' ');
              }}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center h-12 border-t border-primary-200 dark:border-primary-700 text-primary-400 hover:text-primary-600 dark:hover:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-700 transition-colors"
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top navbar */}
        <header className="h-16 bg-primary border-b border-primary-200 dark:border-primary-700 flex items-center justify-between px-6 no-print shadow-sm">
          <h1 className="text-lg font-semibold text-primary-900 dark:text-primary-50">{storeName}</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-primary-500 dark:text-primary-400">Store App</span>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto p-6 bg-primary-50 dark:bg-primary-900/50">
          <div className="animate-fade-in">
            <Outlet />
          </div>
        </div>

        {/* Footer */}
        <footer className="h-10 bg-primary border-t border-primary-200 dark:border-primary-700 flex items-center justify-center px-6 no-print shadow-sm">
          <p className="text-xs text-primary-400 dark:text-primary-500">Thollarkings &copy; 2026 • Professional Retail Management</p>
        </footer>
      </main>
    </div>
  );
}