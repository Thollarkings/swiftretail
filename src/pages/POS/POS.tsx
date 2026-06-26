import React, { useEffect, useState, useCallback } from 'react';
import { Search, Plus, Minus, Trash2, ShoppingBag, X, DollarSign, CreditCard, Building2, ScanLine } from 'lucide-react';
import { useProductStore } from '../../store/productStore';
import { useCart } from '../../hooks/useCart';
import { useBarcodeScanner } from '../../hooks/useBarcodeScanner';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { formatCurrency, calculateTax, formatDate } from '../../utils/format';
import { toast } from '../../store/toastStore';
import { categories } from '../../db/mockData';
import type { Sale } from '../../db/schema';

const paymentOptions = [
  { value: 'Cash', label: '💵 Cash' },
  { value: 'Card', label: '💳 Card' },
  { value: 'Bank Transfer', label: '🏦 Bank Transfer' },
  { value: 'Mixed', label: '🔀 Mixed' },
];

export function POS() {
  const { products, fetchProducts } = useProductStore();
  const cart = useCart();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<Sale['paymentMethod']>('Cash');
  const [amountPaid, setAmountPaid] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [lastSale, setLastSale] = useState<any>(null);
  const [scannerFeedback, setScannerFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleScannedProduct = useCallback((product: any) => {
    cart.addItem(product);
    setScannerFeedback({ type: 'success', message: `✅ ${product.name} added!` });
    setTimeout(() => setScannerFeedback(null), 2000);
  }, [cart]);

  const handleUnknownBarcode = useCallback((barcode: string) => {
    setScannerFeedback({ type: 'error', message: `❌ No product with SKU: ${barcode}` });
    setTimeout(() => setScannerFeedback(null), 3000);
  }, []);

  useBarcodeScanner({
    onProductFound: handleScannedProduct,
    onProductNotFound: handleUnknownBarcode,
  });

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filtered = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !categoryFilter || p.category === categoryFilter;
    return matchesSearch && matchesCategory && p.stockQty > 0;
  });

  const categoryOptions = categories.map((c) => ({ value: c, label: c }));

  const handleCheckout = async () => {
    try {
      const sale = await cart.checkout(paymentMethod, amountPaid, discount);
      setLastSale(sale);
      setCheckoutSuccess(true);
      setShowCheckout(false);
      setAmountPaid(0);
      setDiscount(0);
    } catch (err) {
      console.error('Checkout failed:', err);
    }
  };

  const change = amountPaid - (cart.grandTotal - discount);

  return (
    <div className="flex gap-6 h-[calc(100vh-8rem)]">
      {/* Left: Product Grid */}
      <div className="flex-1 flex flex-col bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 space-y-3">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div className="w-44">
              <Select
                options={categoryOptions}
                placeholder="All"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map((product) => (
              <button
                key={product.id}
                onClick={() => cart.addItem(product)}
                disabled={product.stockQty <= 0}
                className="text-left p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-white"
              >
                <div className="text-sm font-medium text-gray-900 truncate">{product.name}</div>
                <div className="text-xs text-gray-500 mt-0.5">{product.sku}</div>
                <div className="text-sm font-bold text-blue-600 mt-2">{formatCurrency(product.sellingPrice)}</div>
                <div className="text-xs text-gray-400 mt-1">
                  Stock: <span className={product.stockQty <= product.lowStockThreshold ? 'text-red-500 font-medium' : ''}>{product.stockQty}</span>
                </div>
                {product.stockQty <= product.lowStockThreshold && product.stockQty > 0 && (
                  <div className="text-xs text-amber-500 font-medium mt-0.5">Low stock!</div>
                )}
              </button>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-400">No products found</div>
            )}
          </div>
        </div>
      </div>

      {/* Right: Cart Panel */}
      <div className="w-96 flex flex-col bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900">Current Sale</h3>
            <span className="ml-auto text-sm text-gray-500">{cart.itemCount} item{cart.itemCount !== 1 ? 's' : ''}</span>
          </div>
          {scannerFeedback && (
            <div className={`mt-2 px-3 py-1.5 rounded-lg text-xs font-medium ${scannerFeedback.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              <ScanLine className="w-3.5 h-3.5 inline mr-1" />
              {scannerFeedback.message}
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.items.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">Click a product to start selling</p>
            </div>
          ) : (
            cart.items.map((item) => (
              <div key={item.productId} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                  <p className="text-xs text-gray-500">{formatCurrency(item.unitPrice)} each</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => cart.updateQuantity(item.productId, item.quantity - 1)} className="p-1 rounded hover:bg-gray-200 text-gray-500"><Minus className="w-3 h-3" /></button>
                  <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                  <button onClick={() => cart.updateQuantity(item.productId, item.quantity + 1)} className="p-1 rounded hover:bg-gray-200 text-gray-500"><Plus className="w-3 h-3" /></button>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">{formatCurrency(item.total)}</p>
                  <p className="text-xs text-gray-400">Tax: {formatCurrency(calculateTax(item.unitPrice * item.quantity, item.taxRate))}</p>
                </div>
                <button onClick={() => cart.removeItem(item.productId)} className="p-1 text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))
          )}
        </div>

        {/* Cart Summary - always visible */}
        <div className="border-t border-gray-200 p-4 space-y-3">
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatCurrency(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Tax Total</span>
              <span>{formatCurrency(cart.taxTotal)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-gray-900 border-t pt-2">
              <span>Total</span>
              <span>{formatCurrency(cart.grandTotal)}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={cart.clearCart} className="flex-1">Clear</Button>
            <Button onClick={() => setShowCheckout(true)} className="flex-1">Checkout</Button>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowCheckout(false)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Complete Sale</h3>
              <button onClick={() => setShowCheckout(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">{formatCurrency(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-medium">{formatCurrency(cart.taxTotal)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-gray-900 border-t pt-2">
                  <span>Total</span>
                  <span>{formatCurrency(cart.grandTotal)}</span>
                </div>
              </div>

              <Input label="Discount (₦)" type="number" min="0" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} />
              <Select label="Payment Method" options={paymentOptions} value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as Sale['paymentMethod'])} />
              <Input label="Amount Paid" type="number" min="0" step="0.01" value={amountPaid} onChange={(e) => setAmountPaid(Number(e.target.value))} />

              {amountPaid > 0 && (
                <div className={`flex justify-between text-sm font-medium ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  <span>Change</span>
                  <span>{formatCurrency(change)}</span>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button variant="outline" onClick={() => setShowCheckout(false)} className="flex-1">Cancel</Button>
                <Button onClick={handleCheckout} disabled={amountPaid < cart.grandTotal - discount || cart.loading} className="flex-1">
                  {cart.loading ? 'Processing...' : 'Complete Sale'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal with Printable Receipt */}
      {checkoutSuccess && lastSale && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setCheckoutSuccess(false)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 text-sm" id="pos-receipt">
              <div className="text-center mb-4 pb-4 border-b-2 border-dashed border-gray-300">
                <h2 className="text-lg font-bold text-gray-900">Similolu</h2>
                <p className="text-xs text-gray-500">Pharmaceutical Chemists & Supermart</p>
                <p className="text-xs text-gray-500 mt-1">Receipt #R{String(lastSale.id).padStart(5, '0')}</p>
                <p className="text-xs text-gray-500">{formatDate(lastSale.createdAt)}</p>
                <p className="text-xs text-gray-500">Cashier: Store App</p>
              </div>

              <div className="mb-4">
                <div className="flex justify-between text-xs font-semibold text-gray-600 border-b border-gray-200 pb-1.5 mb-2">
                  <span className="flex-1">Item</span>
                  <span className="w-12 text-right">Qty</span>
                  <span className="w-16 text-right">Price</span>
                  <span className="w-20 text-right">Total</span>
                </div>
                {lastSale.items.map((item: any, i: number) => (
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
                  <span>{formatCurrency(lastSale.subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Tax</span>
                  <span>{formatCurrency(lastSale.taxTotal)}</span>
                </div>
                {lastSale.discount > 0 && (
                  <div className="flex justify-between text-xs text-red-600">
                    <span>Discount</span>
                    <span>-{formatCurrency(lastSale.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-gray-900 border-t border-gray-200 pt-2 mt-2">
                  <span>GRAND TOTAL</span>
                  <span>{formatCurrency(lastSale.grandTotal)}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-dashed border-gray-300 text-center text-xs text-gray-600 space-y-0.5">
                <p>Payment: <span className="font-medium text-gray-900">{lastSale.paymentMethod}</span></p>
                <p>Amount Paid: <span className="font-medium text-gray-900">{formatCurrency(lastSale.amountPaid)}</span></p>
                <p>Change: <span className="font-medium text-gray-900">{formatCurrency(lastSale.change)}</span></p>
              </div>

              <div className="mt-4 pt-4 border-t-2 border-dashed border-gray-300 text-center text-xs text-gray-400">
                <p>Thank you for your patronage!</p>
                <p className="mt-0.5">Goods sold are not returnable</p>
              </div>
            </div>

            <div className="border-t border-gray-200 p-4 flex gap-3 no-print">
              <Button variant="outline" onClick={() => { setCheckoutSuccess(false); }} className="flex-1">Close</Button>
              <Button onClick={() => window.print()} className="flex-1">Print Receipt</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}