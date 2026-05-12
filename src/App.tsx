import {useEffect, useMemo, useState} from 'react';
import {RouterProvider} from 'react-router-dom';
import {CartDrawer} from './features/cart/CartDrawer';
import {CartProvider, useCart} from './features/cart/CartContext';
import {createAppRouter} from './app/router';
import {paths} from './app/paths';
import {
  checkDeliveryAvailability,
  getSelectedPincode,
  type DeliveryAvailability,
} from './services/delivery/deliveryService';

function AppContent() {
  const {subtotal} = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [deliveryArea, setDeliveryArea] = useState<DeliveryAvailability | null>(null);
  const [deliveryError, setDeliveryError] = useState<string | null>(null);
  const [isDeliveryLoading, setIsDeliveryLoading] = useState(true);
  const router = useMemo(() => createAppRouter(() => setIsCartOpen(true)), []);
  const minimumOrderError =
    deliveryArea && subtotal < deliveryArea.minOrder ? `Minimum order for your area is ₹${deliveryArea.minOrder}` : null;

  useEffect(() => {
    void refreshDeliveryArea();
  }, []);

  useEffect(() => {
    if (isCartOpen) {
      void refreshDeliveryArea();
    }
  }, [isCartOpen]);

  async function refreshDeliveryArea() {
    const selectedPincode = getSelectedPincode();

    if (!selectedPincode) {
      setDeliveryArea(null);
      setDeliveryError('Please verify your delivery pincode before checkout.');
      setIsDeliveryLoading(false);
      return;
    }

    setIsDeliveryLoading(true);
    const result = await checkDeliveryAvailability(selectedPincode);
    setDeliveryArea(result.data);
    setDeliveryError(result.isAvailable ? null : result.error);
    setIsDeliveryLoading(false);
  }

  return (
    <>
      <RouterProvider router={router} />
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        deliveryFee={deliveryArea?.deliveryFee ?? 0}
        minOrder={deliveryArea?.minOrder}
        deliveryError={minimumOrderError ?? deliveryError}
        isDeliveryLoading={isDeliveryLoading}
        onCheckout={() => {
          if (isDeliveryLoading || deliveryError || minimumOrderError) {
            return;
          }

          setIsCartOpen(false);
          void router.navigate(paths.checkout);
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <CartProvider>
      <AppContent />
    </CartProvider>
  );
}
