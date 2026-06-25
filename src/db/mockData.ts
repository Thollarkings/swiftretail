import type { Product, Customer } from './schema';

export const categories = [
  'Electronics', 'Clothing', 'Food & Beverages', 'Stationery', 'Household',
  'Health & Beauty', 'Sports', 'Books', 'Toys', 'Automotive',
  'Pharmaceuticals', 'Multivitamins', 'Antibiotics',
];

export const mockProducts: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[] = [
  { name: 'Wireless Mouse', sku: 'EL-001', category: 'Electronics', stockQty: 45, costPrice: 1500, sellingPrice: 3500, taxRate: 7.5, lowStockThreshold: 10 },
  { name: 'Bluetooth Speaker', sku: 'EL-002', category: 'Electronics', stockQty: 30, costPrice: 5000, sellingPrice: 12000, taxRate: 7.5, lowStockThreshold: 5 },
  { name: 'USB-C Hub', sku: 'EL-003', category: 'Electronics', stockQty: 22, costPrice: 3000, sellingPrice: 7500, taxRate: 7.5, lowStockThreshold: 5 },
  { name: 'HDMI Cable 2m', sku: 'EL-004', category: 'Electronics', stockQty: 60, costPrice: 800, sellingPrice: 2000, taxRate: 7.5, lowStockThreshold: 15 },
  { name: 'Wireless Charger', sku: 'EL-005', category: 'Electronics', stockQty: 18, costPrice: 2500, sellingPrice: 6000, taxRate: 7.5, lowStockThreshold: 5 },
  { name: 'Men\'s T-Shirt (L)', sku: 'CL-001', category: 'Clothing', stockQty: 100, costPrice: 1500, sellingPrice: 3500, taxRate: 5, lowStockThreshold: 20 },
  { name: 'Women\'s Dress (M)', sku: 'CL-002', category: 'Clothing', stockQty: 55, costPrice: 4000, sellingPrice: 10000, taxRate: 5, lowStockThreshold: 10 },
  { name: 'Denim Jeans (32)', sku: 'CL-003', category: 'Clothing', stockQty: 35, costPrice: 5000, sellingPrice: 12000, taxRate: 5, lowStockThreshold: 8 },
  { name: 'Running Sneakers (42)', sku: 'CL-004', category: 'Clothing', stockQty: 20, costPrice: 8000, sellingPrice: 20000, taxRate: 5, lowStockThreshold: 5 },
  { name: 'Winter Jacket', sku: 'CL-005', category: 'Clothing', stockQty: 12, costPrice: 12000, sellingPrice: 30000, taxRate: 5, lowStockThreshold: 3 },
  { name: 'Coca-Cola 330ml', sku: 'FB-001', category: 'Food & Beverages', stockQty: 200, costPrice: 150, sellingPrice: 300, taxRate: 2.5, lowStockThreshold: 50 },
  { name: 'Spring Water 1L', sku: 'FB-002', category: 'Food & Beverages', stockQty: 150, costPrice: 100, sellingPrice: 200, taxRate: 2.5, lowStockThreshold: 40 },
  { name: 'Potato Chips 150g', sku: 'FB-003', category: 'Food & Beverages', stockQty: 80, costPrice: 300, sellingPrice: 700, taxRate: 2.5, lowStockThreshold: 20 },
  { name: 'Chocolate Bar', sku: 'FB-004', category: 'Food & Beverages', stockQty: 90, costPrice: 400, sellingPrice: 1000, taxRate: 2.5, lowStockThreshold: 20 },
  { name: 'Instant Noodles 5pk', sku: 'FB-005', category: 'Food & Beverages', stockQty: 120, costPrice: 600, sellingPrice: 1500, taxRate: 2.5, lowStockThreshold: 30 },
  { name: 'A4 Copy Paper 500pk', sku: 'ST-001', category: 'Stationery', stockQty: 40, costPrice: 2000, sellingPrice: 5000, taxRate: 5, lowStockThreshold: 10 },
  { name: 'Ballpoint Pen (Blue) 10pk', sku: 'ST-002', category: 'Stationery', stockQty: 200, costPrice: 300, sellingPrice: 800, taxRate: 5, lowStockThreshold: 50 },
  { name: 'Sticky Notes 3x3', sku: 'ST-003', category: 'Stationery', stockQty: 75, costPrice: 250, sellingPrice: 600, taxRate: 5, lowStockThreshold: 20 },
  { name: 'Notebook A5 200pg', sku: 'ST-004', category: 'Stationery', stockQty: 60, costPrice: 500, sellingPrice: 1500, taxRate: 5, lowStockThreshold: 15 },
  { name: 'Dish Soap 500ml', sku: 'HH-001', category: 'Household', stockQty: 50, costPrice: 400, sellingPrice: 1000, taxRate: 5, lowStockThreshold: 15 },
  { name: 'Multi-surface Cleaner', sku: 'HH-002', category: 'Household', stockQty: 35, costPrice: 600, sellingPrice: 1500, taxRate: 5, lowStockThreshold: 10 },
  { name: 'Paper Towels 6pk', sku: 'HH-003', category: 'Household', stockQty: 45, costPrice: 800, sellingPrice: 2000, taxRate: 5, lowStockThreshold: 10 },
  { name: 'Hand Sanitizer 250ml', sku: 'HB-001', category: 'Health & Beauty', stockQty: 65, costPrice: 500, sellingPrice: 1200, taxRate: 5, lowStockThreshold: 15 },
  { name: 'Shampoo 400ml', sku: 'HB-002', category: 'Health & Beauty', stockQty: 40, costPrice: 1000, sellingPrice: 2500, taxRate: 5, lowStockThreshold: 10 },
  { name: 'Toothpaste 100g', sku: 'HB-003', category: 'Health & Beauty', stockQty: 80, costPrice: 300, sellingPrice: 800, taxRate: 5, lowStockThreshold: 20 },
  { name: 'Yoga Mat', sku: 'SP-001', category: 'Sports', stockQty: 15, costPrice: 3000, sellingPrice: 8000, taxRate: 5, lowStockThreshold: 5 },
  { name: 'Jump Rope', sku: 'SP-002', category: 'Sports', stockQty: 25, costPrice: 600, sellingPrice: 1500, taxRate: 5, lowStockThreshold: 5 },
  { name: 'Dumbbell Set 5kg', sku: 'SP-003', category: 'Sports', stockQty: 10, costPrice: 5000, sellingPrice: 12000, taxRate: 5, lowStockThreshold: 3 },
  { name: 'JavaScript: The Good Parts', sku: 'BK-001', category: 'Books', stockQty: 20, costPrice: 3000, sellingPrice: 7500, taxRate: 5, lowStockThreshold: 5 },
  { name: 'Clean Code', sku: 'BK-002', category: 'Books', stockQty: 15, costPrice: 5000, sellingPrice: 12000, taxRate: 5, lowStockThreshold: 3 },
  // Pharmaceuticals
  { name: 'Paracetamol 500mg 100 tabs', sku: 'PH-001', category: 'Pharmaceuticals', stockQty: 200, costPrice: 500, sellingPrice: 1200, taxRate: 2.5, lowStockThreshold: 30 },
  { name: 'Ibuprofen 400mg 50 caps', sku: 'PH-002', category: 'Pharmaceuticals', stockQty: 150, costPrice: 800, sellingPrice: 2000, taxRate: 2.5, lowStockThreshold: 20 },
  { name: 'Aspirin 100mg 100 tabs', sku: 'PH-003', category: 'Pharmaceuticals', stockQty: 180, costPrice: 400, sellingPrice: 1000, taxRate: 2.5, lowStockThreshold: 25 },
  { name: 'Omeprazole 20mg 30 caps', sku: 'PH-004', category: 'Pharmaceuticals', stockQty: 90, costPrice: 1500, sellingPrice: 3500, taxRate: 2.5, lowStockThreshold: 15 },
  { name: 'Loratadine 10mg 30 tabs', sku: 'PH-005', category: 'Pharmaceuticals', stockQty: 120, costPrice: 600, sellingPrice: 1500, taxRate: 2.5, lowStockThreshold: 20 },
  // Multivitamins
  { name: 'Multivitamin Daily 60 tabs', sku: 'MV-001', category: 'Multivitamins', stockQty: 100, costPrice: 2000, sellingPrice: 5000, taxRate: 2.5, lowStockThreshold: 15 },
  { name: 'Vitamin C 1000mg 90 tabs', sku: 'MV-002', category: 'Multivitamins', stockQty: 130, costPrice: 1200, sellingPrice: 3000, taxRate: 2.5, lowStockThreshold: 20 },
  { name: 'Vitamin D3 2000IU 60 caps', sku: 'MV-003', category: 'Multivitamins', stockQty: 85, costPrice: 1500, sellingPrice: 4000, taxRate: 2.5, lowStockThreshold: 15 },
  { name: 'Vitamin B12 1000mcg 100 tabs', sku: 'MV-004', category: 'Multivitamins', stockQty: 70, costPrice: 1000, sellingPrice: 2500, taxRate: 2.5, lowStockThreshold: 15 },
  { name: 'Omega-3 Fish Oil 1000mg 60 caps', sku: 'MV-005', category: 'Multivitamins', stockQty: 60, costPrice: 2500, sellingPrice: 6000, taxRate: 2.5, lowStockThreshold: 10 },
  { name: 'Zinc Gluconate 50mg 100 tabs', sku: 'MV-006', category: 'Multivitamins', stockQty: 110, costPrice: 800, sellingPrice: 2000, taxRate: 2.5, lowStockThreshold: 20 },
  { name: 'Iron Supplement 65mg 90 tabs', sku: 'MV-007', category: 'Multivitamins', stockQty: 75, costPrice: 1000, sellingPrice: 2800, taxRate: 2.5, lowStockThreshold: 15 },
  // Antibiotics
  { name: 'Amoxicillin 500mg 30 caps', sku: 'AB-001', category: 'Antibiotics', stockQty: 80, costPrice: 1500, sellingPrice: 4000, taxRate: 2.5, lowStockThreshold: 15 },
  { name: 'Ciprofloxacin 500mg 20 tabs', sku: 'AB-002', category: 'Antibiotics', stockQty: 60, costPrice: 2000, sellingPrice: 5000, taxRate: 2.5, lowStockThreshold: 10 },
  { name: 'Metronidazole 400mg 30 tabs', sku: 'AB-003', category: 'Antibiotics', stockQty: 100, costPrice: 800, sellingPrice: 2000, taxRate: 2.5, lowStockThreshold: 20 },
  { name: 'Azithromycin 500mg 3 tabs', sku: 'AB-004', category: 'Antibiotics', stockQty: 50, costPrice: 2500, sellingPrice: 6000, taxRate: 2.5, lowStockThreshold: 10 },
  { name: 'Doxycycline 100mg 30 caps', sku: 'AB-005', category: 'Antibiotics', stockQty: 70, costPrice: 1800, sellingPrice: 4500, taxRate: 2.5, lowStockThreshold: 12 },
];

export const mockCustomers: Omit<Customer, 'id' | 'createdAt'>[] = [
  { name: 'John Doe', email: 'john@example.com', phone: '08012345678', address: '123 Main St, Lagos' },
  { name: 'Jane Smith', email: 'jane@example.com', phone: '08087654321', address: '456 Oak Ave, Abuja' },
  { name: 'Ahmed Musa', email: 'ahmed@example.com', phone: '09011112222', address: '789 Pine Rd, Kano' },
  { name: 'Chioma Okafor', email: 'chioma@example.com', phone: '08033334444', address: '321 Elm St, Enugu' },
  { name: 'Mike Johnson', email: 'mike@example.com', phone: '07055556666', address: '654 Birch Ln, Port Harcourt' },
];

export async function seedDatabase(db: any) {
  const count = await db.products.count();
  // If count doesn't match expected, re-seed (handles updating mock data)
  if (count !== mockProducts.length) {
    console.log(`Re-seeding database: ${count} existing, ${mockProducts.length} expected`);
    await db.products.clear();
    await db.sales.clear();
    await db.customers.clear();
    const now = new Date();
    for (const product of mockProducts) {
      await db.products.add({
        ...product,
        createdAt: now,
        updatedAt: now,
      });
    }
    for (const customer of mockCustomers) {
      await db.customers.add({
        ...customer,
        createdAt: now,
      });
    }
    console.log('Database seeded with mock data');
  }
}
