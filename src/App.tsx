import {useMemo, useState} from 'react';
import {RouterProvider} from 'react-router-dom';
import {CartDrawer} from './features/cart/CartDrawer';
import {CartProvider} from './features/cart/CartContext';
import {AuthProvider} from './features/auth/AuthContext';
import {createAppRouter} from './app/router';
import {paths} from './app/paths';

function AppContent() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const router = useMemo(() => createAppRouter(() => setIsCartOpen(true)), []);

  return (
    <>
      <RouterProvider router={router} />
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        deliveryFee={30}
        onCheckout={() => {
          setIsCartOpen(false);
          void router.navigate(paths.checkout);
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </AuthProvider>
  );
}
