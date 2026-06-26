import React from 'react';
import { ChevronDown } from 'lucide-react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export function Select({ label, options, placeholder, className = '', ...props }: SelectProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-semibold text-primary-700 dark:text-primary-300 mb-2">{label}</label>
      )}
      <div className="relative">
        <select
          className={`block w-full rounded-lg border-2 border-primary-300 dark:border-primary-600 px-3 py-2.5 pr-10 text-sm shadow-sm bg-primary dark:bg-primary-800 text-primary-900 dark:text-primary-50 appearance-none transition-all duration-200 focus:outline-none focus:border-accent-500 dark:focus:border-accent-400 focus:ring-2 focus:ring-accent-200 dark:focus:ring-accent-900 disabled:bg-primary-100 dark:disabled:bg-primary-700 disabled:text-primary-400 disabled:cursor-not-allowed ${className}`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-500 dark:text-primary-400 pointer-events-none" />
      </div>
    </div>
  );
}