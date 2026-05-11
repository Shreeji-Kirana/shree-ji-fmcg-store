import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center gap-2 font-medium transition-all focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-primary-500 text-accent-900 hover:bg-primary-600 active:bg-primary-700 shadow-sm',
    secondary: 'bg-accent-900 text-white hover:bg-accent-800 active:bg-accent-700 shadow-sm',
    outline: 'border border-line bg-surface text-accent-700 hover:bg-accent-100',
    ghost: 'bg-transparent text-accent-600 hover:bg-accent-100 font-normal',
    danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 shadow-sm',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm rounded-button',
    md: 'px-5 py-2.5 text-base rounded-button',
    lg: 'px-8 py-4 text-lg rounded-card',
    icon: 'p-2 rounded-button',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
