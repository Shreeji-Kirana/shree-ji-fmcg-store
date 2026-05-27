import {supabase} from '../../lib/supabase/client';
import type {CreateOrderInput, Order} from '../../types';
import type {OrderRepository} from './orderRepository';

interface OrderRow {
  id: string;
  customer_name: string;
  phone: string;
  address_line_1: string;
  address_line_2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string;
  payment_method: Order['paymentMethod'];
  payment_status: Order['paymentStatus'];
  subtotal: number | string;
  delivery_fee: number | string;
  total: number | string;
  order_status: Order['orderStatus'];
  delivery_boy_id: string | null;
  assigned_at: string | null;
  delivered_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

interface CreateGuestOrderRpcItem {
  product_variant_id: string;
  product_name_snapshot: string;
  variant_snapshot: string;
  price_snapshot: number;
  quantity: number;
  total: number;
}

interface CreateGuestOrderRpcPayload {
  customer_name: string;
  phone: string;
  address_line_1: string;
  address_line_2: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  payment_method: Order['paymentMethod'];
  payment_status: Order['paymentStatus'];
  subtotal: number;
  delivery_fee: number;
  total: number;
  notes: string;
  items: CreateGuestOrderRpcItem[];
}

interface CreateGuestOrderRpcResponse {
  success: boolean;
  order_id: string;
}

export const supabaseOrderRepository: OrderRepository = {
  async createGuestOrder(input) {
    const client = getSupabaseClient();
    const now = new Date().toISOString();
    const payload = createGuestOrderPayload(input);

    const {data, error} = await client.rpc('create_guest_order', {
      order_payload: payload,
    });

    if (error) {
      throw new Error(getReadableRpcError(error.message));
    }

    const response = parseCreateGuestOrderResponse(data as unknown);
    if (!response.success) {
      throw new Error('Could not create order. Please try again.');
    }

    return createLocalOrderConfirmation(input, response.order_id, now);
  },

  async listRecentOrders() {
    const client = getSupabaseClient();
    const {data, error} = await client.from('orders').select('*').order('created_at', {ascending: false}).limit(25);

    if (error) {
      throw new Error(`Could not load orders: ${error.message}`);
    }

    return (data ?? []).map((row) => mapOrder(row as OrderRow));
  },
};

function getSupabaseClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  return supabase;
}

function mapOrder(row: OrderRow): Order {
  return {
    id: row.id,
    customerName: row.customer_name,
    phone: row.phone,
    addressLine1: row.address_line_1,
    addressLine2: row.address_line_2 ?? undefined,
    landmark: row.landmark ?? undefined,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    subtotal: Number(row.subtotal),
    deliveryFee: Number(row.delivery_fee),
    total: Number(row.total),
    orderStatus: row.order_status,
    deliveryBoyId: row.delivery_boy_id ?? undefined,
    assignedAt: row.assigned_at ?? undefined,
    deliveredAt: row.delivered_at ?? undefined,
    notes: row.notes ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function createGuestOrderPayload(input: CreateOrderInput): CreateGuestOrderRpcPayload {
  return {
    customer_name: input.customerName,
    phone: input.phone,
    address_line_1: input.addressLine1,
    address_line_2: input.addressLine2 || '',
    landmark: input.landmark || '',
    city: input.city,
    state: input.state,
    pincode: input.pincode,
    payment_method: input.paymentMethod,
    payment_status: input.paymentStatus ?? 'pending',
    subtotal: input.subtotal,
    delivery_fee: input.deliveryFee,
    total: input.total,
    notes: input.notes || '',
    items: input.items.map((item) => ({
      product_variant_id: item.productVariantId,
      product_name_snapshot: item.productNameSnapshot,
      variant_snapshot: item.variantSnapshot,
      price_snapshot: item.priceSnapshot,
      quantity: item.quantity,
      total: item.total,
    })),
  };
}

function parseCreateGuestOrderResponse(data: unknown): CreateGuestOrderRpcResponse {
  if (
    data &&
    typeof data === 'object' &&
    'success' in data &&
    'order_id' in data &&
    data.success === true &&
    typeof data.order_id === 'string'
  ) {
    return {
      success: true,
      order_id: data.order_id,
    };
  }

  throw new Error('Order was submitted, but the confirmation response was invalid. Please contact support.');
}

function getReadableRpcError(message: string) {
  return message.replace(/^ERROR:\s*/i, '').replace(/^.*create_guest_order.*?:\s*/i, '').trim();
}

function createLocalOrderConfirmation(input: CreateOrderInput, orderId: string, now: string): Order {
  return {
    id: orderId,
    customerName: input.customerName,
    phone: input.phone,
    addressLine1: input.addressLine1,
    addressLine2: input.addressLine2 || undefined,
    landmark: input.landmark || undefined,
    city: input.city,
    state: input.state,
    pincode: input.pincode,
    paymentMethod: input.paymentMethod,
    paymentStatus: input.paymentStatus ?? 'pending',
    subtotal: input.subtotal,
    deliveryFee: input.deliveryFee,
    total: input.total,
    orderStatus: 'pending',
    notes: input.notes || undefined,
    createdAt: now,
    updatedAt: now,
  };
}
