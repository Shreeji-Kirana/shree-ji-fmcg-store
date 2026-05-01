import React, {createContext, useContext, useMemo, useState} from 'react';
import type {CartItem, CatalogProduct, ProductVariant} from '../../types';

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addVariant: (product: CatalogProduct, variant: ProductVariant) => void;
  updateQuantity: (variantId: string, delta: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({children}: {children: React.ReactNode}) {
  const [items, setItems] = useState<CartItem[]>([]);

  const value = useMemo<CartContextValue>(() => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

    return {
      items,
      itemCount,
      subtotal,
      addVariant(product, variant) {
        setItems((current) => {
          const existing = current.find((item) => item.variantId === variant.id);

          if (existing) {
            return current.map((item) =>
              item.variantId === variant.id ? {...item, quantity: item.quantity + 1} : item,
            );
          }

          return [
            ...current,
            {
              variantId: variant.id,
              productId: product.id,
              productName: product.name,
              variantName: variant.variantName,
              imageUrl: product.imageUrl,
              price: variant.price,
              mrp: variant.mrp,
              quantity: 1,
            },
          ];
        });
      },
      updateQuantity(variantId, delta) {
        setItems((current) =>
          current
            .map((item) =>
              item.variantId === variantId ? {...item, quantity: Math.max(0, item.quantity + delta)} : item,
            )
            .filter((item) => item.quantity > 0),
        );
      },
      clearCart() {
        setItems([]);
      },
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }

  return context;
}
