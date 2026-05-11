import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className = '', ...props }) => {
  return (
    <div className={`w-full ${className}`}>
      {label && <label className="mb-1.5 ml-1 block text-sm font-semibold text-accent-700">{label}</label>}
      <input
        className={`w-full rounded-button border bg-accent-50 px-4 py-2.5 transition-all focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary-200 ${
          error ? 'border-red-500 focus:border-red-500' : 'border-line focus:border-primary-500'
        }`}
        {...props}
      />
      {error && <p className="ml-1 mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
};
