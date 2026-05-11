import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`overflow-hidden rounded-card border border-line bg-surface shadow-card transition-all duration-300 ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-card-hover active:translate-y-0 active:shadow-card' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};
