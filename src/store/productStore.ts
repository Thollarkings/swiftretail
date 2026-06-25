import { create } from 'zustand';
import db, { type Product } from '../db/schema';

interface ProductState {
  products: Product[];
  loading: boolean;
  error: string | null;
  fetchProducts: () => Promise<void>;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateProduct: (id: number, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: number) => Promise<void>;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  loading: false,
  error: null,

  fetchProducts: async () => {
    set({ loading: true, error: null });
    try {
      const products = await db.products.toArray();
      set({ products, loading: false });
    } catch (err) {
      set({ error: 'Failed to fetch products', loading: false });
    }
  },

  addProduct: async (productData) => {
    try {
      const now = new Date();
      const id = await db.products.add({
        ...productData,
        createdAt: now,
        updatedAt: now,
      });
      const newProduct = await db.products.get(id);
      if (newProduct) {
        set({ products: [...get().products, newProduct] });
      }
    } catch (err) {
      set({ error: 'Failed to add product' });
    }
  },

  updateProduct: async (id, productData) => {
    try {
      await db.products.update(id, { ...productData, updatedAt: new Date() });
      const updated = await db.products.get(id);
      if (updated) {
        set({
          products: get().products.map((p) => (p.id === id ? updated : p)),
        });
      }
    } catch (err) {
      set({ error: 'Failed to update product' });
    }
  },

  deleteProduct: async (id) => {
    try {
      await db.products.delete(id);
      set({ products: get().products.filter((p) => p.id !== id) });
    } catch (err) {
      set({ error: 'Failed to delete product' });
    }
  },
}));