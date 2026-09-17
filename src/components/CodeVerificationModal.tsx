import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

interface CodeVerificationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  requiredCode: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline' | 'success' | 'warning';
}

export function CodeVerificationModal({
  isOpen,
  title,
  message,
  requiredCode,
  onConfirm,
  onCancel,
  confirmLabel = 'Confirm Delete',
  variant = 'danger',
}: CodeVerificationModalProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (code === requiredCode) {
      setCode('');
      setError('');
      onConfirm();
    } else {
      setError('Incorrect code. Please try again.');
    }
  };

  const handleCancel = () => {
    setCode('');
    setError('');
    onCancel();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={handleCancel}>
      <div
        className="bg-primary dark:bg-primary-800 rounded-xl shadow-xl w-full max-w-md mx-4 animate-slide-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-primary-200 dark:border-primary-700">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-danger-50 dark:bg-danger-900/30">
              <AlertTriangle className="w-5 h-5 text-danger-600 dark:text-danger-400" />
            </div>
            <h3 className="text-lg font-bold text-primary-900 dark:text-primary-50">{title}</h3>
          </div>
          <button
            onClick={handleCancel}
            className="text-primary-400 hover:text-primary-600 dark:hover:text-primary-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-primary-600 dark:text-primary-300 leading-relaxed">{message}</p>
          <div>
            <label className="block text-sm font-semibold text-primary-700 dark:text-primary-300 mb-2">
              Enter security code to confirm:
            </label>
            <Input
              type="password"
              placeholder="Security code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setError('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSubmit();
              }}
              error={error || undefined}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              variant={variant}
            >
              {confirmLabel}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
