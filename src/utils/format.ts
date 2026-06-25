export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
  }).format(amount);
}

export function toDate(value: any): Date {
  if (value instanceof Date && !isNaN(value.getTime())) return value;
  if (typeof value === 'string' || typeof value === 'number') {
    const d = new Date(value);
    if (!isNaN(d.getTime())) return d;
  }
  return new Date();
}

export function formatDate(date: any): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(toDate(date));
}

export function formatDateShort(date: any): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(toDate(date));
}

export function calculateTax(price: number, taxRate: number): number {
  return price * (taxRate / 100);
}

export function calculateTotal(items: { unitPrice: number; quantity: number; taxRate: number }[]): {
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
} {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const taxTotal = items.reduce(
    (sum, item) => sum + calculateTax(item.unitPrice * item.quantity, item.taxRate),
    0
  );
  return { subtotal, taxTotal, grandTotal: subtotal + taxTotal };
}