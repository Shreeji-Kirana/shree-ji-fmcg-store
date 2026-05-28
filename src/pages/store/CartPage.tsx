import {ArrowLeft, ShoppingBag, Trash2} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {paths} from '../../app/paths';
import {ProductImage} from '../../components/catalog/ProductImage';
import {Button} from '../../components/ui/Button';
import {Card} from '../../components/ui/Card';
import {QuantityStepper} from '../../features/cart/QuantityStepper';
import {useCart} from '../../features/cart/CartContext';
import {
  checkDeliveryAvailability,
  getSelectedPincode,
  type DeliveryAvailability,
} from '../../services/delivery/deliveryService';

export function CartPage() {
  const navigate = useNavigate();
  const {cart, items, itemCount, subtotal, updateQuantity, removeItem, clearCart} = useCart();
  const [deliveryArea, setDeliveryArea] = useState<DeliveryAvailability | null>(null);
  const [deliveryError, setDeliveryError] = useState<string | null>(null);
  const [isDeliveryLoading, setIsDeliveryLoading] = useState(true);
  const deliveryFee = deliveryArea?.deliveryFee ?? 0;
  const total = subtotal + deliveryFee;
  const minimumOrderError =
    deliveryArea && subtotal < deliveryArea.minOrder ? `Minimum order for your area is ₹${deliveryArea.minOrder}` : null;
  // Shown as advisory warnings only — never block navigation. Checkout enforces everything on submit.
  const checkoutWarning = minimumOrderError ?? deliveryError;

  useEffect(() => {
    const selectedPincode = getSelectedPincode();

    if (!selectedPincode) {
      // No pincode yet — fine, user will enter it on the checkout page.
      setDeliveryArea(null);
      setDeliveryError(null);
      setIsDeliveryLoading(false);
      return;
    }

    setIsDeliveryLoading(true);
    void checkDeliveryAvailability(selectedPincode)
      .then((result) => {
        setDeliveryArea(result.data);
        setDeliveryError(result.isAvailable ? null : result.error);
      })
      .finally(() => setIsDeliveryLoading(false));
  }, []);

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60dvh] max-w-md flex-col items-center justify-center px-2 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary-100 text-accent-900">
          <ShoppingBag size={38} />
        </div>
        <h1 className="mt-5 text-3xl font-black text-accent-900">Your cart is empty</h1>
        <p className="mt-2 text-sm font-medium text-gray-500">Add grocery items from the store to start checkout.</p>
        <Button className="mt-6" onClick={() => navigate(paths.store)}>
          Back to Store
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-5 pb-6 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,360px)] lg:gap-6">
      <section className="min-w-0">
        <div className="mb-5 flex items-center gap-3">
          <Button className="shrink-0" variant="ghost" size="icon" onClick={() => navigate(paths.store)}>
            <ArrowLeft size={20} />
          </Button>
          <div className="min-w-0">
            <h1 className="text-2xl font-black leading-tight text-accent-900">Your Cart</h1>
            <p className="text-sm text-gray-500">
              {itemCount} {itemCount === 1 ? 'item' : 'items'} ready for checkout
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.product_variant_id} className="p-3 sm:p-4">
              <div className="flex min-w-0 gap-3 sm:gap-4">
                <div className="aspect-square h-16 w-16 shrink-0 overflow-hidden rounded-card bg-accent-100 p-1.5 sm:h-20 sm:w-20">
                  <ProductImage
                    src={item.image_url}
                    alt={item.product_name}
                    label={item.product_name}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="line-clamp-2 text-sm font-black leading-5 text-gray-950 sm:text-base">
                        {item.product_name}
                      </h2>
                      <p className="mt-1 text-xs font-semibold text-gray-500">{item.variant_name}</p>
                    </div>
                    <p className="shrink-0 text-base font-black text-primary-700">₹{item.price * item.quantity}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <QuantityStepper
                      quantity={item.quantity}
                      label={`Quantity for ${item.product_name}`}
                      maxQuantity={item.stock_qty}
                      onDecrement={() => updateQuantity(item.product_variant_id, -1)}
                      onIncrement={() => updateQuantity(item.product_variant_id, 1)}
                    />
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-black uppercase tracking-wide text-red-600 hover:bg-red-50"
                      onClick={() => removeItem(item.product_variant_id)}
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <Card className="h-fit p-4 sm:p-5">
        <h2 className="font-black text-accent-900">Cart Summary</h2>
        <p className="mt-1 truncate text-xs font-semibold text-gray-400">Cart ID: {cart.cart_id}</p>
        <div className="mt-5 space-y-2 border-t border-gray-100 pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Subtotal</span>
            <span className="font-bold">₹{subtotal}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Delivery</span>
            <span className="font-bold">
              {isDeliveryLoading ? 'Checking...' : deliveryArea ? `₹${deliveryFee}` : 'At checkout'}
            </span>
          </div>
          <div className="flex justify-between border-t border-gray-100 pt-3 text-lg">
            <span className="font-black">Total</span>
            <span className="font-black text-primary-700">
              {deliveryArea ? `₹${total}` : `₹${subtotal} + delivery`}
            </span>
          </div>
        </div>
        {checkoutWarning && (
          <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50 p-3 text-sm font-semibold text-amber-800">
            {checkoutWarning}
          </div>
        )}
        <Button
          fullWidth
          size="lg"
          className="mt-5"
          onClick={() => navigate(paths.checkout)}
        >
          Proceed to Checkout
        </Button>
        <Button fullWidth variant="ghost" className="mt-2 text-red-600" onClick={clearCart}>
          Clear Cart
        </Button>
      </Card>
    </div>
  );
}
