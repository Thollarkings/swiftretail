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

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`${
          collapsed ? 'w-16' : 'w-64'
        } flex flex-col bg-white border-r border-gray-200 transition-all duration-300 no-print`}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 px-4 h-16 border-b border-gray-200">
          <Store className="w-8 h-8 text-blue-600 flex-shrink-0" />
          {!collapsed && (
            <span className="text-xl font-bold text-gray-900 whitespace-nowrap">
              Similolu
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
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center h-12 border-t border-gray-200 text-gray-400 hover:text-gray-600 hover:bg-gray-50"
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top navbar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 no-print">
          <h1 className="text-lg font-semibold text-gray-900">Similolu Pharmaceutical Chemists & Supermart</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">Store App</span>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </div>

        {/* Footer */}
        <footer className="h-10 bg-white border-t border-gray-200 flex items-center justify-center px-6 no-print">
          <p className="text-xs text-gray-400">Similolu &copy; 2026</p>
        </footer>
      </main>
    </div>
  );
}