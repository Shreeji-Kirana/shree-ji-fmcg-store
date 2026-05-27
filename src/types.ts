export type ID = string;

export interface Category {
  id: ID;
  name: string;
  slug: string;
  imageUrl?: string;
  isActive: boolean;
}

export interface Product {
  id: ID;
  categoryId: ID;
  name: string;
  slug: string;
  brand?: string;
  description?: string;
  imageUrl?: string;
  isActive: boolean;
}

export type UnitType = 'piece' | 'g' | 'kg' | 'ml' | 'l' | 'pack';

export interface ProductVariant {
  id: ID;
  productId: ID;
  variantName: string;
  unitValue?: number;
  unitType: UnitType;
  price: number;
  mrp?: number;
  stockQty: number;
  sku?: string;
  isActive: boolean;
}

export interface CatalogProduct extends Product {
  category?: Category;
  variants: ProductVariant[];
}

export interface CartItem {
  product_variant_id: ID;
  product_name: string;
  variant_name: string;
  price: number;
  quantity: number;
  image_url?: string;
  /** Live stock level — set when adding a variant and refreshed on backend validation. */
  stock_qty?: number;
}

export interface Cart {
  cart_id: ID;
  items: CartItem[];
  updated_at: number;
}

export type PaymentMethod = 'cod' | 'upi';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'packed'
  | 'assigned'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface CheckoutCustomer {
  customerName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  notes?: string;
}

export interface OrderItemInput {
  productVariantId: ID;
  productNameSnapshot: string;
  variantSnapshot: string;
  priceSnapshot: number;
  quantity: number;
  total: number;
}

export interface CreateOrderInput extends CheckoutCustomer {
  paymentMethod: PaymentMethod;
  /**
   * Explicitly set when payment is captured before order creation (e.g. UPI via Razorpay).
   * Defaults to 'pending' when omitted.
   */
  paymentStatus?: PaymentStatus;
  subtotal: number;
  deliveryFee: number;
  total: number;
  items: OrderItemInput[];
}

export interface Order {
  id: ID;
  customerName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  deliveryFee: number;
  total: number;
  orderStatus: OrderStatus;
  deliveryBoyId?: ID;
  assignedAt?: string;
  deliveredAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DeliveryBoy {
  id: ID;
  name: string;
  phone?: string;
  isActive: boolean;
}

export interface ServiceablePincode {
  pincode: string;
  deliveryFee: number;
  minOrder: number;
  isActive: boolean;
}

export interface StoreSettings {
  storeName: string;
  whatsappNumber: string;
  supportNumber: string;
  upiId: string;
  codEnabled: boolean;
  deliveryEnabled: boolean;
}
