import { useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useToastStore, type Toast as ToastData, type ToastType } from '../../store/toastStore';

const config: Record<
  ToastType,
  { icon: typeof CheckCircle; container: string; iconColor: string }
> = {
  success: {
    icon: CheckCircle,
    container: 'bg-success-50 border-success-500 text-success-700',
    iconColor: 'text-success-600',
  },
  error: {
    icon: XCircle,
    container: 'bg-danger-50 border-danger-500 text-danger-700',
    iconColor: 'text-danger-600',
  },
  warning: {
    icon: AlertTriangle,
    container: 'bg-warning-50 border-warning-500 text-warning-700',
    iconColor: 'text-warning-600',
  },
  info: {
    icon: Info,
    container: 'bg-accent-50 border-accent-500 text-accent-700',
    iconColor: 'text-accent-600',
  },
};

function ToastItem({ toast }: { toast: ToastData }) {
  const removeToast = useToastStore((s) => s.removeToast);
  const { icon: Icon, container, iconColor } = config[toast.type];

  useEffect(() => {
    if (toast.duration > 0) {
      const timer = setTimeout(() => removeToast(toast.id), toast.duration);
      return () => clearTimeout(timer);
    }
  }, [toast.id, toast.duration, removeToast]);

  return (
    <div
      role="alert"
      className={`pointer-events-auto flex items-start gap-3 w-80 max-w-[90vw] rounded-xl border-2 px-4 py-3 shadow-lg animate-slide-in-down ${container}`}
    >
      <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${iconColor}`} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold break-words">{toast.message}</p>
        {toast.description && (
          <p className="text-xs mt-0.5 opacity-90 break-words">{toast.description}</p>
        )}
      </div>
      <button
        onClick={() => removeToast(toast.id)}
        aria-label="Dismiss notification"
        className="flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 no-print pointer-events-none">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  );
}
