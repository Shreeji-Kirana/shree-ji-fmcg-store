import React, {createContext, useContext, useMemo, useState} from 'react';
import type {Cart, CartItem, CatalogProduct, ProductVariant} from '../../types';
import {
  addToCart,
  clearCart as clearStoredCart,
  getCart,
  removeFromCart,
  updateQuantity as updateStoredQuantity,
  validateCartWithBackend,
} from '../../services/cart/cartService';

interface CartContextValue {
  cart: Cart;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  itemsByVariantId: Record<string, CartItem>;
  addVariant: (product: CatalogProduct, variant: ProductVariant) => void;
  updateQuantity: (variantId: string, delta: number) => void;
  setQuantity: (product: CatalogProduct, variant: ProductVariant, quantity: number) => void;
  removeItem: (variantId: string) => void;
  getVariantQuantity: (variantId: string) => number;
  refreshCart: () => void;
  validateCart: typeof validateCartWithBackend;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({children}: {children: React.ReactNode}) {
  const [cart, setCart] = useState<Cart>(() => getCart());

  const value = useMemo<CartContextValue>(() => {
    const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    const itemsByVariantId = Object.fromEntries(cart.items.map((item) => [item.product_variant_id, item]));

    function syncCart(nextCart: Cart) {
      setCart(nextCart);
    }

    return {
      cart,
      items: cart.items,
      itemCount,
      subtotal,
      itemsByVariantId,
      addVariant(product, variant) {
        syncCart(
          addToCart({
            product_variant_id: variant.id,
            product_name: product.name,
            variant_name: variant.variantName,
            price: variant.price,
            quantity: 1,
            image_url: product.imageUrl,
            stock_qty: variant.stockQty,
          }),
        );
      },
      updateQuantity(variantId, delta) {
        const currentQuantity = itemsByVariantId[variantId]?.quantity ?? 0;
        syncCart(updateStoredQuantity(variantId, currentQuantity + delta));
      },
      setQuantity(product, variant, quantity) {
        if (quantity <= 0) {
          syncCart(removeFromCart(variant.id));
          return;
        }

        const existingQuantity = itemsByVariantId[variant.id]?.quantity ?? 0;
        if (existingQuantity === 0) {
          syncCart(
            addToCart({
              product_variant_id: variant.id,
              product_name: product.name,
              variant_name: variant.variantName,
              price: variant.price,
              quantity,
              image_url: product.imageUrl,
            }),
          );
          return;
        }

        syncCart(updateStoredQuantity(variant.id, quantity));
      },
      removeItem(variantId) {
        syncCart(removeFromCart(variantId));
      },
      getVariantQuantity(variantId) {
        return itemsByVariantId[variantId]?.quantity ?? 0;
      },
      refreshCart() {
        syncCart(getCart());
      },
      async validateCart() {
        const result = await validateCartWithBackend();
        syncCart(result.cart);
        return result;
      },
      clearCart() {
        syncCart(clearStoredCart());
      },
    };
  }, [cart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }

  return context;
}
