import Dexie, { type EntityTable } from 'dexie';

export interface Product {
  id?: number;
  name: string;
  sku: string;
  category: string;
  stockQty: number;
  costPrice: number;
  sellingPrice: number;
  taxRate: number;
  lowStockThreshold: number;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItem {
  id?: number;
  productId: number;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  total: number;
}

export interface Sale {
  id?: number;
  items: CartItem[];
  subtotal: number;
  taxTotal: number;
  discount: number;
  grandTotal: number;
  paymentMethod: 'Cash' | 'Card' | 'Bank Transfer' | 'Mixed';
  amountPaid: number;
  change: number;
  createdAt: Date;
}

export interface Customer {
  id?: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  createdAt: Date;
}

const db = new Dexie('SwiftRetailDB') as Dexie & {
  products: EntityTable<Product, 'id'>;
  cart: EntityTable<CartItem, 'id'>;
  sales: EntityTable<Sale, 'id'>;
  customers: EntityTable<Customer, 'id'>;
};

db.version(1).stores({
  products: '++id, name, sku, category, stockQty',
  cart: '++id, productId',
  sales: '++id, createdAt',
  customers: '++id, name, email, phone',
});

export default db;