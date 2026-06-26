import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-semibold text-primary-700 dark:text-primary-300 mb-2">{label}</label>
        )}
        <input
          ref={ref}
          className={`block w-full rounded-lg border-2 px-3 py-2.5 text-sm shadow-sm placeholder:text-primary-400 dark:placeholder:text-primary-500 bg-primary dark:bg-primary-800 text-primary-900 dark:text-primary-50 transition-all duration-200 focus:outline-none ${
            error 
              ? 'border-danger-500 dark:border-danger-400 focus:border-danger-600 focus:ring-2 focus:ring-danger-300 dark:focus:ring-danger-800' 
              : 'border-primary-300 dark:border-primary-600 focus:border-accent-500 dark:focus:border-accent-400 focus:ring-2 focus:ring-accent-200 dark:focus:ring-accent-900'
          } disabled:bg-primary-100 dark:disabled:bg-primary-700 disabled:text-primary-400 disabled:cursor-not-allowed ${className}`}
          {...props}
        />
        {error && <p className="mt-1.5 text-sm font-medium text-danger-600 dark:text-danger-400">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';