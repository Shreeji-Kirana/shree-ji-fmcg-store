import {Minus, Plus} from 'lucide-react';

interface QuantityStepperProps {
  quantity: number;
  onDecrement: () => void;
  onIncrement: () => void;
  size?: 'sm' | 'md';
  label: string;
}

export function QuantityStepper({quantity, onDecrement, onIncrement, size = 'md', label}: QuantityStepperProps) {
  const buttonSize = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const valueSize = size === 'sm' ? 'h-7 min-w-7 text-xs' : 'h-8 min-w-8 text-sm';

  return (
    <div
      className="inline-flex shrink-0 items-center rounded-lg border border-primary-200 bg-primary-50 p-0.5 text-accent-900"
      aria-label={label}
    >
      <button
        type="button"
        className={`${buttonSize} inline-flex items-center justify-center rounded-md bg-white text-accent-900 shadow-sm hover:bg-primary-100`}
        onClick={onDecrement}
        aria-label="Decrease quantity"
      >
        <Minus size={14} />
      </button>
      <span className={`${valueSize} inline-flex items-center justify-center px-1 font-black tabular-nums`}>
        {quantity}
      </span>
      <button
        type="button"
        className={`${buttonSize} inline-flex items-center justify-center rounded-md bg-white text-accent-900 shadow-sm hover:bg-primary-100`}
        onClick={onIncrement}
        aria-label="Increase quantity"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
