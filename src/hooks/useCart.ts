import { useState, useCallback } from 'react';
import db, { type CartItem, type Product, type Sale } from '../db/schema';
import { calculateTax } from '../utils/format';
import { autoSaveToLocalStorage, exportBackup, saveBackupFile } from '../utils/backup';
import { toast } from '../store/toastStore';

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  const addItem = useCallback(async (product: Product, quantity: number = 1) => {
    const existing = items.find((item) => item.productId === product.id);
    const alreadyInCart = existing ? existing.quantity : 0;

    // Prevent overselling beyond available stock.
    if (alreadyInCart + quantity > product.stockQty) {
      const remaining = Math.max(0, product.stockQty - alreadyInCart);
      if (remaining <= 0) {
        toast.warning(
          'Out of stock',
          `${product.name} has no more units available to sell.`
        );
        return;
      }
      toast.warning(
        'Limited stock',
        `Only ${remaining} unit(s) of ${product.name} left. Quantity adjusted.`
      );
      quantity = remaining;
    }

    if (existing) {
      setItems((prev) =>
        prev.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: item.quantity + quantity,
                total: (item.quantity + quantity) * item.unitPrice + calculateTax((item.quantity + quantity) * item.unitPrice, item.taxRate),
              }
            : item
        )
      );
    } else {
      const newItem: CartItem = {
        productId: product.id!,
        name: product.name,
        sku: product.sku,
        quantity,
        unitPrice: product.sellingPrice,
        taxRate: product.taxRate,
        total: quantity * product.sellingPrice + calculateTax(quantity * product.sellingPrice, product.taxRate),
      };
      setItems((prev) => [...prev, newItem]);
    }
  }, [items]);

  const removeItem = useCallback((productId: number) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? {
              ...item,
              quantity,
              total: quantity * item.unitPrice + calculateTax(quantity * item.unitPrice, item.taxRate),
            }
          : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const taxTotal = items.reduce(
    (sum, item) => sum + calculateTax(item.unitPrice * item.quantity, item.taxRate),
    0
  );
  const grandTotal = subtotal + taxTotal;

  const checkout = useCallback(
    async (paymentMethod: Sale['paymentMethod'], amountPaid: number, discount: number = 0) => {
      setLoading(true);
      try {
        const sale: Omit<Sale, 'id'> = {
          items: [...items],
          subtotal,
          taxTotal,
          discount,
          grandTotal: grandTotal - discount,
          paymentMethod,
          amountPaid,
          change: amountPaid - (grandTotal - discount),
          createdAt: new Date(),
        };
        await db.sales.add(sale);
        // Decrease stock
        for (const item of items) {
          const product = await db.products.get(item.productId);
          if (product) {
            await db.products.update(item.productId, {
              stockQty: product.stockQty - item.quantity,
            });
          }
        }
        setItems([]);
        // Auto-save to localStorage as fallback
        autoSaveToLocalStorage();
        // Silent backup save to the app storage location in Electron
        const fullBackup = await exportBackup();
        await saveBackupFile(fullBackup);
        return sale;
      } catch (err) {
        console.error('Checkout failed:', err);
        toast.error('Checkout failed', 'The sale could not be completed. Please try again.');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [items, subtotal, taxTotal, grandTotal]
  );

  return {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    subtotal,
    taxTotal,
    grandTotal,
    checkout,
    loading,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
  };
}