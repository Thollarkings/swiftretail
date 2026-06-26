import React, { useState, useEffect } from 'react';
import { Package, ShoppingCart, TrendingUp } from 'lucide-react';
import db from '../../db/schema';
import { formatCurrency } from '../../utils/format';
import type { Product, Sale } from '../../db/schema';

export function Dashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStockItems: 0,
  });
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);

  useEffect(() => {
    async function load() {
      const products = await db.products.toArray();
      const lowStock = products.filter((p: Product) => p.stockQty <= p.lowStockThreshold);
      setStats({
        totalProducts: products.length,
        lowStockItems: lowStock.length,
      });
      setLowStockProducts(lowStock);
    }
    load();
  }, []);

  const cards = [
    { label: 'Total Products', value: stats.totalProducts, icon: Package, color: 'text-accent-600 dark:text-accent-400', bg: 'bg-accent-50 dark:bg-accent-900/20' },
    { label: 'Low Stock Items', value: stats.lowStockItems, icon: TrendingUp, color: 'text-danger-600 dark:text-danger-400', bg: 'bg-danger-50 dark:bg-danger-900/20' },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-primary-900 dark:text-primary-50">Dashboard</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.map((card) => (
          <div key={card.label} className="bg-primary dark:bg-primary-800 rounded-xl border-2 border-primary-200 dark:border-primary-700 p-6 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow duration-200">
            <div className={`p-3 rounded-lg ${card.bg}`}>
              <card.icon className={`w-6 h-6 ${card.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-primary-600 dark:text-primary-400">{card.label}</p>
              <p className="text-3xl font-bold text-primary-900 dark:text-primary-50">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Low stock items */}
      <div className="bg-primary dark:bg-primary-800 rounded-xl border-2 border-primary-200 dark:border-primary-700 shadow-sm">
        <div className="px-6 py-4 border-b-2 border-primary-200 dark:border-primary-700">
          <h3 className="text-lg font-bold text-primary-900 dark:text-primary-50">Low stock items</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left font-semibold text-primary-700 dark:text-primary-300 border-b-2 border-primary-200 dark:border-primary-700">
                <th className="px-6 py-3">Product</th>
                <th className="px-6 py-3">SKU</th>
                <th className="px-6 py-3">Stock</th>
                <th className="px-6 py-3">Threshold</th>
              </tr>
            </thead>
            <tbody>
              {lowStockProducts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-primary-400 dark:text-primary-500">
                    No low stock items today.
                  </td>
                </tr>
              ) : (
                lowStockProducts.map((product) => (
                  <tr key={product.id} className="border-b border-primary-100 dark:border-primary-700 hover:bg-primary-50 dark:hover:bg-primary-700/50 transition-colors duration-150">
                    <td className="px-6 py-3 font-medium text-primary-900 dark:text-primary-50">{product.name}</td>
                    <td className="px-6 py-3 text-primary-600 dark:text-primary-400">{product.sku}</td>
                    <td className="px-6 py-3 font-semibold text-danger-600 dark:text-danger-400">{product.stockQty}</td>
                    <td className="px-6 py-3 text-primary-600 dark:text-primary-400">{product.lowStockThreshold}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}