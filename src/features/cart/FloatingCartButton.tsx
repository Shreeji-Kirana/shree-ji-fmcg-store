import {ShoppingBag} from 'lucide-react';
import {useLocation, useNavigate} from 'react-router-dom';
import {paths} from '../../app/paths';
import {useCart} from './CartContext';

export function FloatingCartButton() {
  const {itemCount, subtotal} = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const shouldHide = itemCount === 0 || location.pathname === paths.cart || location.pathname === paths.checkout;

  if (shouldHide) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[4.75rem] z-40 flex justify-center px-4 sm:bottom-6">
      <button
        type="button"
        className="pointer-events-auto flex w-full max-w-sm items-center justify-between gap-3 rounded-2xl bg-accent-900 px-4 py-3 text-white shadow-2xl shadow-gray-900/20 ring-1 ring-white/20"
        onClick={() => navigate(paths.cart)}
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-500 text-accent-900">
            <ShoppingBag size={18} />
          </span>
          <span className="min-w-0 text-left">
            <span className="block text-sm font-black leading-tight">View Cart</span>
            <span className="block truncate text-xs font-semibold text-white/70">
              {itemCount} {itemCount === 1 ? 'item' : 'items'} added
            </span>
          </span>
        </span>
        <span className="shrink-0 rounded-xl bg-white px-3 py-1.5 text-sm font-black text-accent-900">₹{subtotal}</span>
      </button>
    </div>
  );
}
