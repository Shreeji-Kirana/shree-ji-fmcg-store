import {supabase} from '../../lib/supabase/client';
import type {Cart, CartItem} from '../../types';

export type AddToCartInput = CartItem;

export interface CartValidationIssue {
  product_variant_id: string;
  reason: 'missing' | 'inactive' | 'price_changed' | 'invalid_quantity';
  message: string;
}

export interface CartValidationResult {
  isValid: boolean;
  cart: Cart;
  issues: CartValidationIssue[];
}

interface ProductVariantValidationRow {
  id: string;
  variant_name: string;
  price: number | string;
  is_active: boolean;
  products?: {
    name: string;
    image_url: string | null;
    is_active: boolean;
  } | null;
}

const cartStorageKey = 'cart';
const cartExpiryMs = 7 * 24 * 60 * 60 * 1000;

export function getCart(): Cart {
  const fallbackCart = createEmptyCart();
  const storage = getStorage();

  if (!storage) {
    return fallbackCart;
  }

  try {
    const rawCart = storage.getItem(cartStorageKey);

    if (!rawCart) {
      saveCart(fallbackCart);
      return fallbackCart;
    }

    const parsed = JSON.parse(rawCart);
    const cart = normalizeCart(parsed);

    if (!cart || isExpired(cart)) {
      clearCart();
      return createEmptyCart();
    }

    if (JSON.stringify(cart) !== rawCart) {
      saveCart(cart);
    }

    return cart;
  } catch {
    clearCart();
    return createEmptyCart();
  }
}

export function saveCart(cart: Cart): Cart {
  const normalizedCart = normalizeCart({
    ...cart,
    updated_at: Date.now(),
  });

  const safeCart = normalizedCart ?? createEmptyCart();
  const storage = getStorage();

  if (!storage) {
    return safeCart;
  }

  try {
    storage.setItem(cartStorageKey, JSON.stringify(safeCart));
  } catch {
    return safeCart;
  }

  return safeCart;
}

export function addToCart(item: AddToCartInput): Cart {
  const validItem = normalizeCartItem(item);
  const cart = getCart();

  if (!validItem) {
    return cart;
  }

  const existingItem = cart.items.find((cartItem) => cartItem.product_variant_id === validItem.product_variant_id);
  const nextItems = existingItem
    ? cart.items.map((cartItem) =>
        cartItem.product_variant_id === validItem.product_variant_id
          ? {...cartItem, quantity: cartItem.quantity + validItem.quantity}
          : cartItem,
      )
    : [...cart.items, validItem];

  return saveCart({...cart, items: nextItems});
}

export function removeFromCart(variantId: string): Cart {
  const cart = getCart();
  return saveCart({
    ...cart,
    items: cart.items.filter((item) => item.product_variant_id !== variantId),
  });
}

export function updateQuantity(variantId: string, quantity: number): Cart {
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return removeFromCart(variantId);
  }

  const cart = getCart();
  return saveCart({
    ...cart,
    items: cart.items.map((item) =>
      item.product_variant_id === variantId ? {...item, quantity: Math.max(1, Math.floor(quantity))} : item,
    ),
  });
}

export function clearCart(): Cart {
  const emptyCart = createEmptyCart();
  const storage = getStorage();

  if (!storage) {
    return emptyCart;
  }

  try {
    storage.setItem(cartStorageKey, JSON.stringify(emptyCart));
  } catch {
    return emptyCart;
  }

  return emptyCart;
}

export async function validateCartWithBackend(): Promise<CartValidationResult> {
  const cart = getCart();

  if (cart.items.length === 0) {
    return {isValid: true, cart, issues: []};
  }

  if (!supabase) {
    return {
      isValid: false,
      cart,
      issues: [
        {
          product_variant_id: 'cart',
          reason: 'missing',
          message: 'Could not validate cart because Supabase is not configured.',
        },
      ],
    };
  }

  const variantIds = cart.items.map((item) => item.product_variant_id);
  const {data, error} = await supabase
    .from('product_variants')
    .select('id, variant_name, price, is_active, products!inner(name, image_url, is_active)')
    .in('id', variantIds);

  if (error) {
    return {
      isValid: false,
      cart,
      issues: [
        {
          product_variant_id: 'cart',
          reason: 'missing',
          message: `Could not validate cart: ${error.message}`,
        },
      ],
    };
  }

  const rowsById = new Map((data ?? []).map((row) => [row.id, row as unknown as ProductVariantValidationRow]));
  const issues: CartValidationIssue[] = [];
  const nextItems: CartItem[] = [];

  for (const item of cart.items) {
    const row = rowsById.get(item.product_variant_id);

    if (!row) {
      issues.push({
        product_variant_id: item.product_variant_id,
        reason: 'missing',
        message: `${item.product_name} is no longer available.`,
      });
      continue;
    }

    if (!row.is_active || !row.products?.is_active) {
      issues.push({
        product_variant_id: item.product_variant_id,
        reason: 'inactive',
        message: `${item.product_name} is currently inactive and was removed from your cart.`,
      });
      continue;
    }

    if (item.quantity < 1 || !Number.isFinite(item.quantity)) {
      issues.push({
        product_variant_id: item.product_variant_id,
        reason: 'invalid_quantity',
        message: `${item.product_name} had an invalid quantity and was removed from your cart.`,
      });
      continue;
    }

    const backendPrice = Number(row.price);
    const priceChanged = item.price !== backendPrice;

    if (priceChanged) {
      issues.push({
        product_variant_id: item.product_variant_id,
        reason: 'price_changed',
        message: `${item.product_name} price changed from ₹${item.price} to ₹${backendPrice}.`,
      });
    }

    nextItems.push({
      product_variant_id: item.product_variant_id,
      product_name: row.products.name,
      variant_name: row.variant_name,
      price: backendPrice,
      quantity: Math.floor(item.quantity),
      image_url: row.products.image_url ?? item.image_url,
    });
  }

  const updatedCart = saveCart({...cart, items: nextItems});

  return {
    isValid: issues.length === 0,
    cart: updatedCart,
    issues,
  };
}

function createEmptyCart(): Cart {
  return {
    cart_id: createCartId(),
    items: [],
    updated_at: Date.now(),
  };
}

function normalizeCart(value: unknown): Cart | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const candidate = value as Partial<Cart>;
  const cartId = typeof candidate.cart_id === 'string' && candidate.cart_id ? candidate.cart_id : createCartId();
  const updatedAt = typeof candidate.updated_at === 'number' ? candidate.updated_at : Date.now();
  const items = Array.isArray(candidate.items) ? candidate.items.map(normalizeCartItem).filter(Boolean) : [];

  return {
    cart_id: cartId,
    items,
    updated_at: updatedAt,
  };
}

function normalizeCartItem(value: unknown): CartItem | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const candidate = value as Partial<CartItem>;
  const quantity = Number(candidate.quantity);
  const price = Number(candidate.price);

  if (
    typeof candidate.product_variant_id !== 'string' ||
    !candidate.product_variant_id ||
    typeof candidate.product_name !== 'string' ||
    !candidate.product_name ||
    typeof candidate.variant_name !== 'string' ||
    !candidate.variant_name ||
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isFinite(quantity) ||
    quantity < 1
  ) {
    return null;
  }

  return {
    product_variant_id: candidate.product_variant_id,
    product_name: candidate.product_name,
    variant_name: candidate.variant_name,
    price,
    quantity: Math.floor(quantity),
    image_url: typeof candidate.image_url === 'string' ? candidate.image_url : undefined,
  };
}

function isExpired(cart: Cart) {
  return Date.now() - cart.updated_at > cartExpiryMs;
}

function getStorage() {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function createCartId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `cart_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}
