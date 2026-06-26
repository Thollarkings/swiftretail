import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  /** Optional secondary line of text */
  description?: string;
  /** Auto-dismiss duration in ms. Set to 0 to disable auto-dismiss. */
  duration: number;
}

interface ToastState {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

let counter = 0;
function nextId(): string {
  counter += 1;
  return `toast-${Date.now()}-${counter}`;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  addToast: (toast) => {
    const id = nextId();
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    return id;
  },

  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },

  clearToasts: () => set({ toasts: [] }),
}));

// Convenience helpers so callers don't need the hook (usable outside React).
function show(type: ToastType, message: string, description?: string, duration = 3500): string {
  return useToastStore.getState().addToast({ type, message, description, duration });
}

export const toast = {
  success: (message: string, description?: string, duration?: number) =>
    show('success', message, description, duration),
  error: (message: string, description?: string, duration?: number) =>
    show('error', message, description, duration ?? 5000),
  warning: (message: string, description?: string, duration?: number) =>
    show('warning', message, description, duration ?? 4500),
  info: (message: string, description?: string, duration?: number) =>
    show('info', message, description, duration),
  dismiss: (id: string) => useToastStore.getState().removeToast(id),
};
