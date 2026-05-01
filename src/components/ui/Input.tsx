import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className = '', ...props }) => {
  return (
    <div className={`w-full ${className}`}>
      {label && <label className="block text-sm font-semibold text-gray-700 mb-1.5 ml-1">{label}</label>}
      <input
        className={`w-full px-4 py-2.5 bg-gray-50 border-2 rounded-xl transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500/20 ${
          error ? 'border-red-500 focus:border-red-500' : 'border-transparent focus:border-green-500'
        }`}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-500 ml-1">{error}</p>}
    </div>
  );
};
