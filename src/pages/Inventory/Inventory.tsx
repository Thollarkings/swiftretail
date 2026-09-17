import React, { useEffect, useState } from 'react';
import { Search, Plus, Pencil, Trash2, AlertTriangle, X } from 'lucide-react';
import { useProductStore } from '../../store/productStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { CodeVerificationModal } from '../../components/CodeVerificationModal';
import { getSettingsCode } from '../../utils/settingsCode';
import { formatCurrency, formatDate } from '../../utils/format';
import { categories } from '../../db/mockData';
import type { Product } from '../../db/schema';

const DELETE_CODE = 'akin54';

export function Inventory() {
  const { products, loading, fetchProducts, addProduct, updateProduct, deleteProduct } = useProductStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [showEditConfirm, setShowEditConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [productToDelete, setProductToDelete] = useState<number | null>(null);
  const [form, setForm] = useState({
    name: '', sku: '', category: '', stockQty: 0, costPrice: 0,
    sellingPrice: 0, taxRate: 0, lowStockThreshold: 0,
  });

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filtered = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !categoryFilter || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', sku: '', category: '', stockQty: 0, costPrice: 0, sellingPrice: 0, taxRate: 0, lowStockThreshold: 0 });
    setShowModal(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setForm({
      name: product.name, sku: product.sku, category: product.category,
      stockQty: product.stockQty, costPrice: product.costPrice,
      sellingPrice: product.sellingPrice, taxRate: product.taxRate,
      lowStockThreshold: product.lowStockThreshold,
    });
    setShowEditConfirm(true);
  };

  const handleEditConfirm = () => {
    setShowEditConfirm(false);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      await updateProduct(editing.id!, form);
    } else {
      await addProduct(form);
    }
    setShowModal(false);
  };

  const handleDelete = async (id: number) => {
    setProductToDelete(id);
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (productToDelete) {
      await deleteProduct(productToDelete);
      setProductToDelete(null);
      setShowDeleteConfirm(false);
    }
  };

  const categoryOptions = categories.map((c) => ({ value: c, label: c }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-primary-900 dark:text-primary-50">Inventory</h2>
        <Button onClick={openAdd}>
          <Plus className="w-4 h-4 mr-2" /> Add Product
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 items-end">
        <div className="flex-1 max-w-sm">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-400 dark:text-primary-500" />
            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="block w-full rounded-lg border-2 border-primary-300 dark:border-primary-600 pl-10 pr-3 py-2.5 text-sm shadow-sm placeholder:text-primary-400 dark:placeholder:text-primary-500 bg-primary dark:bg-primary-800 text-primary-900 dark:text-primary-50 transition-all duration-200 focus:outline-none focus:border-accent-500 dark:focus:border-accent-400 focus:ring-2 focus:ring-accent-200 dark:focus:ring-accent-900"
            />
          </div>
        </div>
        <div className="w-48">
          <Select
            options={categoryOptions}
            placeholder="All Categories"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-primary dark:bg-primary-800 rounded-xl border-2 border-primary-200 dark:border-primary-700 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left font-semibold text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-primary-700/50 border-b-2 border-primary-200 dark:border-primary-700">
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">SKU</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Stock</th>
                <th className="px-6 py-3">Cost Price</th>
                <th className="px-6 py-3">Selling Price</th>
                <th className="px-6 py-3">Tax</th>
                <th className="px-6 py-3">Last Updated</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-6 py-8 text-center text-primary-400 dark:text-primary-500">Loading...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-8 text-center text-primary-400 dark:text-primary-500">No products found.</td>
                </tr>
              ) : (
                filtered.map((product) => (
                  <tr key={product.id} className="border-b border-primary-100 dark:border-primary-700 hover:bg-primary-50 dark:hover:bg-primary-700/50 transition-colors duration-150">
                    <td className="px-6 py-3 font-medium text-primary-900 dark:text-primary-50">{product.name}</td>
                    <td className="px-6 py-3 text-primary-600 dark:text-primary-400">{product.sku}</td>
                    <td className="px-6 py-3">
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-accent-50 dark:bg-accent-900/30 text-accent-700 dark:text-accent-400">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <span className={product.stockQty <= product.lowStockThreshold ? 'text-danger-600 dark:text-danger-400 font-medium' : 'text-primary-900 dark:text-primary-50'}>
                          {product.stockQty}
                        </span>
                        {product.stockQty <= product.lowStockThreshold && (
                          <AlertTriangle className="w-4 h-4 text-danger-500 dark:text-danger-400" aria-label="Low stock" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-3 text-primary-600 dark:text-primary-400">{formatCurrency(product.costPrice)}</td>
                    <td className="px-6 py-3 font-medium text-primary-900 dark:text-primary-50">{formatCurrency(product.sellingPrice)}</td>
                    <td className="px-6 py-3 text-primary-600 dark:text-primary-400">{product.taxRate}%</td>
                    <td className="px-6 py-3 text-primary-600 dark:text-primary-400">{formatDate(product.updatedAt)}</td>
                    <td className="px-6 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(product)} className="p-1 text-primary-400 dark:text-primary-500 hover:text-accent-600 dark:hover:text-accent-400 transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(product.id!)} className="p-1 text-primary-400 dark:text-primary-500 hover:text-danger-600 dark:hover:text-danger-400 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">{editing ? 'Edit Product' : 'Add Product'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input label="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                <Input label="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
              </div>
              <Select label="Category" options={categoryOptions} placeholder="Select category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Stock Quantity" type="number" min="0" value={form.stockQty} onChange={(e) => setForm({ ...form, stockQty: Number(e.target.value) })} required />
                <Input label="Low Stock Threshold" type="number" min="0" value={form.lowStockThreshold} onChange={(e) => setForm({ ...form, lowStockThreshold: Number(e.target.value) })} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Cost Price (₦)" type="number" min="0" step="0.01" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: Number(e.target.value) })} required />
                <Input label="Selling Price (₦)" type="number" min="0" step="0.01" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: Number(e.target.value) })} required />
              </div>
              <Input label="Tax Rate (%)" type="number" min="0" max="100" step="0.1" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })} required />
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" type="button" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button type="submit">{editing ? 'Update' : 'Add Product'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Code Verification Modal for Edit */}
      <CodeVerificationModal
        isOpen={showEditConfirm}
        title="Edit Product"
        message="Enter the security code to confirm editing this inventory item. Changes will be saved to the database."
        requiredCode={getSettingsCode()}
        confirmLabel="Edit Product"
        variant="primary"
        onConfirm={handleEditConfirm}
        onCancel={() => {
          setShowEditConfirm(false);
          setEditing(null);
        }}
      />

      {/* Code Verification Modal for Delete */}
      <CodeVerificationModal
        isOpen={showDeleteConfirm}
        title="Delete Product"
        message="This action cannot be undone. Enter the security code to confirm deletion."
        requiredCode={DELETE_CODE}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setProductToDelete(null);
          setShowDeleteConfirm(false);
        }}
      />
    </div>
  );
}