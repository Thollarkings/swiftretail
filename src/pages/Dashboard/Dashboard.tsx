import React, { useState, useEffect } from 'react';
import { Package, ShoppingCart, TrendingUp } from 'lucide-react';
import db from '../../db/schema';
import { formatCurrency } from '../../utils/format';
import type { Product, Sale } from '../../db/schema';

export function Dashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalSales: 0,
    lowStockItems: 0,
  });
  const [recentSales, setRecentSales] = useState<Sale[]>([]);

  useEffect(() => {
    async function load() {
      const products = await db.products.toArray();
      const sales = await db.sales.orderBy('createdAt').reverse().limit(10).toArray();
      setStats({
        totalProducts: products.length,
        totalSales: sales.length,
        lowStockItems: products.filter((p: Product) => p.stockQty <= p.lowStockThreshold).length,
      });
      setRecentSales(sales);
    }
    load();
  }, []);

  const cards = [
    { label: 'Total Products', value: stats.totalProducts, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Total Sales', value: stats.totalSales, icon: ShoppingCart, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Low Stock Items', value: stats.lowStockItems, icon: TrendingUp, color: 'text-red-600', bg: 'bg-red-50' },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-6 flex items-center gap-4">
            <div className={`p-3 rounded-lg ${card.bg}`}>
              <card.icon className={`w-6 h-6 ${card.color}`} />
            </div>
            <div>
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Sales */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Sales</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="px-6 py-3 font-medium">Items</th>
                <th className="px-6 py-3 font-medium">Payment</th>
                <th className="px-6 py-3 font-medium">Total</th>
                <th className="px-6 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentSales.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-400">
                    No sales yet. Start selling from the POS!
                  </td>
                </tr>
              ) : (
                recentSales.map((sale) => (
                  <tr key={sale.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-6 py-3 text-gray-900">
                      {sale.items.length} item{sale.items.length > 1 ? 's' : ''}
                    </td>
                    <td className="px-6 py-3">
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700">
                        {sale.paymentMethod}
                      </span>
                    </td>
                    <td className="px-6 py-3 font-medium text-gray-900">
                      {formatCurrency(sale.grandTotal)}
                    </td>
                    <td className="px-6 py-3 text-gray-500">
                      {new Date(sale.createdAt).toLocaleDateString()}
                    </td>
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