import { useEffect, useRef, useCallback } from 'react';
import db from '../db/schema';
import type { Product } from '../db/schema';

interface BarcodeScannerOptions {
  onProductFound: (product: Product) => void;
  onProductNotFound: (barcode: string) => void;
  /** Time in ms between keystrokes to consider it a scanner (default: 100) */
  scanThreshold?: number;
}

/**
 * Hook that listens for barcode scanner input.
 * Physical barcode scanners simulate keyboard input — they type the code
 * followed by 'Enter' very rapidly. This hook detects that pattern.
 */
export function useBarcodeScanner({
  onProductFound,
  onProductNotFound,
  scanThreshold = 100,
}: BarcodeScannerOptions) {
  const bufferRef = useRef('');
  const lastKeyTimeRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const processBarcode = useCallback(async (barcode: string) => {
    const trimmed = barcode.trim();
    if (!trimmed) return;

    // Try to find product by SKU (most common for scanners) or name
    const product = await db.products
      .filter((p) => p.sku.toLowerCase() === trimmed.toLowerCase())
      .first();

    if (product) {
      onProductFound(product);
    } else {
      onProductNotFound(trimmed);
    }
  }, [onProductFound, onProductNotFound]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input/textarea
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const now = Date.now();

      // If it's 'Enter', process the buffer
      if (e.key === 'Enter' && bufferRef.current.length > 0) {
        e.preventDefault();
        processBarcode(bufferRef.current);
        bufferRef.current = '';
        lastKeyTimeRef.current = now;
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        return;
      }

      // If it's a printable character
      if (e.key.length === 1) {
        const timeSinceLast = now - lastKeyTimeRef.current;

        // If time between keys is > threshold, it's probably manual typing — reset
        if (timeSinceLast > scanThreshold && bufferRef.current.length > 0) {
          bufferRef.current = '';
        }

        bufferRef.current += e.key;
        lastKeyTimeRef.current = now;

        // Set a timeout to clear buffer if no more keys arrive
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
        timerRef.current = setTimeout(() => {
          bufferRef.current = '';
        }, scanThreshold * 3);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [processBarcode, scanThreshold]);

  return { processBarcode };
}