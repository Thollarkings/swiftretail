import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ScanLine, Package, Plus, Minus, CheckCircle, XCircle, Loader2, Barcode, Search } from 'lucide-react';
import { useBarcodeScanner } from '../../hooks/useBarcodeScanner';
import { useProductStore } from '../../store/productStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { formatCurrency } from '../../utils/format';
import { categories } from '../../db/mockData';
import type { Product } from '../../db/schema';

export function InventoryScan() {
  const { products, fetchProducts, updateProduct, addProduct } = useProductStore();
  const [mode, setMode] = useState<'scan' | 'add'>('scan');
  const [search, setSearch] = useState('');
  const [quantityToAdd, setQuantityToAdd] = useState(1);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string; sku?: string } | null>(null);
  const [foundProduct, setFoundProduct] = useState<Product | null>(null);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [form, setForm] = useState({
    name: '', sku: '', category: '', stockQty: 0, costPrice: 0,
    sellingPrice: 0, taxRate: 0, lowStockThreshold: 0,
  });
  const nameRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const categoryOptions = categories.map((c) => ({ value: c, label: c }));

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Search products by name or SKU
  useEffect(() => {
    if (search.trim().length < 1) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }
    const q = search.toLowerCase();
    const results = products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    );
    setSearchResults(results);
    setShowResults(results.length > 0);
  }, [search, products]);

  // Handle barcode scan — look up product by SKU
  const handleScannedProduct = useCallback(async (product: any) => {
    const fullProduct = product;
    setFoundProduct(fullProduct);
    setSearch(fullProduct.sku);
    setShowResults(false);
    setFeedback({ type: 'success', message: `✅ ${fullProduct.name} found!`, sku: fullProduct.sku });
    setTimeout(() => setFeedback(null), 3000);
  }, []);

  const handleUnknownBarcode = useCallback((barcode: string) => {
    // Pre-fill the add form with the scanned SKU
    setMode('add');
    setForm((prev) => ({ ...prev, sku: barcode }));
    setFeedback({ type: 'error', message: `❌ No product with SKU: ${barcode}. Fill in details below.` });
    setTimeout(() => setFeedback(null), 5000);
    setTimeout(() => nameRef.current?.focus(), 100);
  }, []);

  useBarcodeScanner({
    onProductFound: handleScannedProduct,
    onProductNotFound: handleUnknownBarcode,
  });

  // Select a product from search results
  const selectProduct = (product: Product) => {
    setFoundProduct(product);
    setSearch(product.name + ' (' + product.sku + ')');
    setShowResults(false);
    setQuantityToAdd(1);
  };

  // Clear selected product
  const clearSelection = () => {
    setFoundProduct(null);
    setSearch('');
    setSearchResults([]);
    setShowResults(false);
    searchRef.current?.focus();
  };

  // Add stock to existing product
  const handleAddStock = async () => {
    if (!foundProduct || quantityToAdd <= 0) return;
    const newQty = foundProduct.stockQty + quantityToAdd;
    await updateProduct(foundProduct.id!, { stockQty: newQty });
    setFeedback({ type: 'success', message: `✅ Added ${quantityToAdd} to ${foundProduct.name}. New stock: ${newQty}` });
    setQuantityToAdd(1);
    setFoundProduct(null);
    setSearch('');
    await fetchProducts();
    setTimeout(() => setFeedback(null), 3000);
  };

  // Add a new product (from scan that wasn't found)
  const handleAddNewProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.sku) {
      setFeedback({ type: 'error', message: 'Product name and SKU are required.' });
      return;
    }
    await addProduct(form);
    setFeedback({ type: 'success', message: `✅ ${form.name} added to inventory!` });
    setMode('scan');
    setForm({ name: '', sku: '', category: '', stockQty: 0, costPrice: 0, sellingPrice: 0, taxRate: 0, lowStockThreshold: 0 });
    await fetchProducts();
    setTimeout(() => setFeedback(null), 3000);
  };

  // Quick set quantity
  const quickQuantities = [1, 5, 10, 25, 50, 100];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Update Inventory</h2>
          <p className="text-sm text-gray-500 mt-1">Search by product name, type a SKU code, or use a barcode scanner</p>
        </div>
      </div>

      {/* Scanner status indicator */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3">
        <div className="p-2 rounded-lg bg-blue-50">
          <ScanLine className="w-6 h-6 text-blue-600" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-900">Barcode Scanner Ready</p>
          <p className="text-xs text-gray-500">Point your scanner at a barcode, search by name, or type a SKU code</p>
        </div>
      </div>

      {/* Feedback toast */}
      {feedback && (
        <div className={`flex items-center gap-2 p-4 rounded-xl text-sm ${
          feedback.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {feedback.type === 'success' ? <CheckCircle className="w-5 h-5 flex-shrink-0" /> : <XCircle className="w-5 h-5 flex-shrink-0" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Search: Name or SKU */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 relative">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              ref={searchRef}
              type="text"
              placeholder="Search by product name or type/scan a SKU code..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setFoundProduct(null); }}
              onKeyDown={(e) => { if (e.key === 'Enter' && searchResults.length > 0) selectProduct(searchResults[0]); }}
              className="w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          {foundProduct && (
            <Button variant="outline" size="sm" onClick={clearSelection}>Clear</Button>
          )}
        </div>

        {/* Search dropdown results */}
        {showResults && !foundProduct && (
          <div className="absolute z-20 left-4 right-4 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
            {searchResults.map((product) => (
              <button
                key={product.id}
                onClick={() => selectProduct(product)}
                className="w-full text-left px-4 py-3 hover:bg-blue-50 flex items-center gap-3 border-b border-gray-100 last:border-0"
              >
                <Package className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                  <p className="text-xs text-gray-500">SKU: {product.sku} | {product.category}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-semibold text-gray-900">{formatCurrency(product.sellingPrice)}</p>
                  <p className={`text-xs ${product.stockQty <= product.lowStockThreshold ? 'text-red-500' : 'text-green-600'}`}>
                    Stock: {product.stockQty}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {search.trim() && !showResults && !foundProduct && (
          <p className="text-xs text-gray-400 mt-2">
            No products found. Try a different name or scan a barcode to add a new product.
          </p>
        )}
      </div>

      {/* Found Product - Add Stock */}
      {foundProduct && (
        <div className="bg-white rounded-xl border-2 border-blue-200 p-6 space-y-4">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-green-50">
              <Package className="w-8 h-8 text-green-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900">{foundProduct.name}</h3>
              <p className="text-sm text-gray-500">SKU: {foundProduct.sku}</p>
              <div className="flex gap-4 mt-2">
                <span className="text-sm bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{foundProduct.category}</span>
                <span className="text-sm font-medium">
                  Current Stock: <span className="text-green-600 font-bold">{foundProduct.stockQty}</span>
                </span>
                <span className="text-sm">{formatCurrency(foundProduct.sellingPrice)}</span>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Add Stock Quantity</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {quickQuantities.map((qty) => (
                <button
                  key={qty}
                  onClick={() => setQuantityToAdd(qty)}
                  className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                    quantityToAdd === qty
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  +{qty}
                </button>
              ))}
            </div>
            <div className="flex gap-3 items-end">
              <div className="w-32">
                <Input
                  type="number"
                  min="1"
                  value={quantityToAdd}
                  onChange={(e) => setQuantityToAdd(Math.max(1, Number(e.target.value)))}
                />
              </div>
              <Button onClick={handleAddStock}>
                <Plus className="w-4 h-4 mr-2" /> Add to Stock
              </Button>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              New stock will be: {foundProduct.stockQty + quantityToAdd}
            </p>
          </div>
        </div>
      )}

      {/* Add New Product Form (shown when scanned SKU not found) */}
      {mode === 'add' && !foundProduct && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Barcode className="w-5 h-5 text-gray-500" />
            <h3 className="font-semibold text-gray-900">Add New Product</h3>
          </div>
          <form onSubmit={handleAddNewProduct} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} ref={nameRef} required />
              <Input label="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
            </div>
            <Select label="Category" options={categoryOptions} placeholder="Select category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Initial Stock" type="number" min="0" value={form.stockQty} onChange={(e) => setForm({ ...form, stockQty: Number(e.target.value) })} required />
              <Input label="Low Stock Threshold" type="number" min="0" value={form.lowStockThreshold} onChange={(e) => setForm({ ...form, lowStockThreshold: Number(e.target.value) })} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Cost Price (₦)" type="number" min="0" step="0.01" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: Number(e.target.value) })} required />
              <Input label="Selling Price (₦)" type="number" min="0" step="0.01" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: Number(e.target.value) })} required />
            </div>
            <Input label="Tax Rate (%)" type="number" min="0" max="100" step="0.1" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })} required />
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setMode('scan')}>Cancel</Button>
              <Button type="submit">Add Product</Button>
            </div>
          </form>
        </div>
      )}

      {/* Quick stats */}
      <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-600">
        <p>Total Products: <strong>{products.length}</strong></p>
        <p className="mt-1">Low stock items: <strong className="text-red-600">{products.filter((p) => p.stockQty <= p.lowStockThreshold).length}</strong></p>
      </div>
    </div>
  );
}