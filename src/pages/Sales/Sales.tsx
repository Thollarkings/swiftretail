import React, { useState, useEffect } from 'react';
import { Search, FileText, Printer, X, DollarSign, ShoppingBag } from 'lucide-react';
import db from '../../db/schema';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { formatCurrency, formatDate } from '../../utils/format';
import type { Sale } from '../../db/schema';

function getTodayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export function Sales() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [todayStats, setTodayStats] = useState({ count: 0, revenue: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

  function safeDate(val: any): Date {
    if (val instanceof Date) return val;
    if (typeof val === 'string' || typeof val === 'number') return new Date(val);
    return new Date();
  }

  useEffect(() => {
    async function load() {
      try {
        const data = await db.sales.orderBy('createdAt').reverse().toArray();
        setSales(data);

        const { start, end } = getTodayRange();
        const todaySales = data.filter((s: any) => {
          const d = safeDate(s.createdAt);
          return d >= start && d <= end;
        });
        setTodayStats({
          count: todaySales.length,
          revenue: todaySales.reduce((sum: number, s: any) => sum + (s.grandTotal || 0), 0),
        });
      } catch (err) {
        console.error('Failed to load sales:', err);
      }
      setLoading(false);
    }
    load();
  }, []);

  const filtered = sales.filter((s) => {
    // Filter by today's date
    const { start, end } = getTodayRange();
    const d = safeDate(s.createdAt);
    const isToday = d >= start && d <= end;
    
    if (!isToday) return false;
    
    // Then apply search filter
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      s.paymentMethod.toLowerCase().includes(q) ||
      s.items.some((item) => item.name.toLowerCase().includes(q)) ||
      formatDate(s.createdAt).toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Sales History</h2>
      </div>

      {/* Today's Sales Summary */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-6">
        <div className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-600" />
          <div>
            <p className="text-xs text-gray-500">Today's Revenue</p>
            <p className="text-lg font-bold text-gray-900">{formatCurrency(todayStats.revenue)}</p>
          </div>
        </div>
        <div className="w-px h-10 bg-gray-200" />
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-blue-600" />
          <div>
            <p className="text-xs text-gray-500">Today's Sales</p>
            <p className="text-lg font-bold text-gray-900">{todayStats.count} sale{todayStats.count !== 1 ? 's' : ''}</p>
          </div>
        </div>
      </div>

      <div className="max-w-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            placeholder="Search sales..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-3 font-medium">ID</th>
                <th className="px-6 py-3 font-medium">Items</th>
                <th className="px-6 py-3 font-medium">Payment</th>
                <th className="px-6 py-3 font-medium">Total</th>
                <th className="px-6 py-3 font-medium">Discount</th>
                <th className="px-6 py-3 font-medium">Date</th>
                <th className="px-6 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-400">Loading...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-400">No sales found.</td>
                </tr>
              ) : (
                filtered.map((sale) => (
                  <tr key={sale.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-6 py-3 text-gray-600">#{sale.id}</td>
                    <td className="px-6 py-3 text-gray-900">
                      {sale.items.length} item{sale.items.length > 1 ? 's' : ''}
                    </td>
                    <td className="px-6 py-3">
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-50 text-blue-700">
                        {sale.paymentMethod}
                      </span>
                    </td>
                    <td className="px-6 py-3 font-medium text-gray-900">
                      {formatCurrency(sale.grandTotal)}
                    </td>
                    <td className="px-6 py-3 text-gray-600">
                      {sale.discount > 0 ? formatCurrency(sale.discount) : '-'}
                    </td>
                    <td className="px-6 py-3 text-gray-500">
                      {formatDate(sale.createdAt)}
                    </td>
                    <td className="px-6 py-3">
                      <button
                        onClick={() => setSelectedSale(sale)}
                        className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receipt Modal - Printable */}
      {selectedSale && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setSelectedSale(null)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 text-sm" id="sales-receipt">
              <div className="text-center mb-4 pb-4 border-b-2 border-dashed border-gray-300">
                <h2 className="text-lg font-bold text-gray-900">Similolu</h2>
                <p className="text-xs text-gray-500">Your Trusted Store</p>
                <p className="text-xs text-gray-500 mt-1">Receipt #R{String(selectedSale.id).padStart(5, '0')}</p>
                <p className="text-xs text-gray-500">{formatDate(selectedSale.createdAt)}</p>
              </div>

              <div className="mb-4">
                <div className="flex justify-between text-xs font-semibold text-gray-600 border-b border-gray-200 pb-1.5 mb-2">
                  <span className="flex-1">Item</span>
                  <span className="w-12 text-right">Qty</span>
                  <span className="w-16 text-right">Price</span>
                  <span className="w-20 text-right">Total</span>
                </div>
                {selectedSale.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-xs py-1">
                    <span className="flex-1 truncate">{item.name}</span>
                    <span className="w-12 text-right text-gray-600">{item.quantity}</span>
                    <span className="w-16 text-right text-gray-600">{formatCurrency(item.unitPrice)}</span>
                    <span className="w-20 text-right font-medium">{formatCurrency(item.total)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed border-gray-300 pt-3 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Subtotal</span>
                  <span>{formatCurrency(selectedSale.subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Tax</span>
                  <span>{formatCurrency(selectedSale.taxTotal)}</span>
                </div>
                {selectedSale.discount > 0 && (
                  <div className="flex justify-between text-xs text-red-600">
                    <span>Discount</span>
                    <span>-{formatCurrency(selectedSale.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-gray-900 border-t border-gray-200 pt-2 mt-2">
                  <span>GRAND TOTAL</span>
                  <span>{formatCurrency(selectedSale.grandTotal)}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-dashed border-gray-300 text-center text-xs text-gray-600 space-y-0.5">
                <p>Payment: <span className="font-medium text-gray-900">{selectedSale.paymentMethod}</span></p>
                <p>Amount Paid: <span className="font-medium text-gray-900">{formatCurrency(selectedSale.amountPaid)}</span></p>
                <p>Change: <span className="font-medium text-gray-900">{formatCurrency(selectedSale.change)}</span></p>
              </div>

              <div className="mt-4 pt-4 border-t-2 border-dashed border-gray-300 text-center text-xs text-gray-400">
                <p>Thank you for your patronage!</p>
                <p className="mt-0.5">Goods sold are not returnable</p>
              </div>
            </div>

            <div className="border-t border-gray-200 p-4 flex gap-3 no-print">
              <Button variant="outline" onClick={() => setSelectedSale(null)} className="flex-1">Close</Button>
              <Button onClick={() => window.print()} className="flex-1">
                <Printer className="w-4 h-4 mr-2" /> Print Receipt
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}