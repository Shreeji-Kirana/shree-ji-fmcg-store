import {Minus, Plus, ShoppingBag, X} from 'lucide-react';
import {Button} from '../../components/ui/Button';
import {useCart} from './CartContext';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
  deliveryFee: number;
}

export function CartDrawer({isOpen, onClose, onCheckout, deliveryFee}: CartDrawerProps) {
  const {items, subtotal, updateQuantity} = useCart();

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50">
      <button className="absolute inset-0 bg-gray-950/40" onClick={onClose} aria-label="Close cart" />
      <aside className="absolute inset-y-0 right-0 flex h-dvh w-full max-w-md flex-col bg-white shadow-2xl">
        <header className="flex shrink-0 items-center justify-between border-b border-gray-100 px-4 py-3 sm:px-5 sm:py-4">
          <div className="flex items-center gap-3">
            <ShoppingBag className="text-primary-600" size={22} />
            <h2 className="text-lg font-black text-primary-900">Basket</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close cart">
            <X size={22} />
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <ShoppingBag className="text-gray-200" size={56} />
              <p className="font-bold">Your basket is empty</p>
              <p className="max-w-xs text-sm text-gray-500">Add products from the store to continue checkout.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <article key={item.variantId} className="flex min-w-0 gap-3 rounded-xl border border-gray-100 p-3 sm:gap-4">
                  <img
                    src={item.imageUrl}
                    alt={item.productName}
                    className="h-14 w-14 shrink-0 rounded-lg object-cover sm:h-16 sm:w-16"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="line-clamp-2 text-sm font-bold leading-5">{item.productName}</h3>
                        <p className="text-xs font-semibold text-gray-500">{item.variantName}</p>
                      </div>
                      <p className="shrink-0 font-black">₹{item.price * item.quantity}</p>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.variantId, -1)}>
                        <Minus size={14} />
                      </Button>
                      <span className="w-8 text-center text-sm font-black">{item.quantity}</span>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.variantId, 1)}>
                        <Plus size={14} />
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <footer className="safe-bottom shrink-0 border-t border-gray-100 bg-gray-50 p-4 sm:p-5">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-bold">₹{subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Delivery</span>
                <span className="font-bold">₹{deliveryFee}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-3 text-lg">
                <span className="font-black">Total</span>
                <span className="font-black text-primary-700">₹{subtotal + deliveryFee}</span>
              </div>
            </div>
            <Button fullWidth size="lg" className="mt-4" onClick={onCheckout}>
              Checkout
            </Button>
          </footer>
        )}
      </aside>
    </div>
  );
}
