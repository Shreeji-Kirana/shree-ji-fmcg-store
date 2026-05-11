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

export const supabaseOrderRepository: OrderRepository = {
  async createGuestOrder(input) {
    const client = getSupabaseClient();
    const orderId = crypto.randomUUID();
    const now = new Date().toISOString();

    const {error: orderError} = await client
      .from('orders')
      .insert({
        id: orderId,
        customer_name: input.customerName,
        phone: input.phone,
        address_line_1: input.addressLine1,
        address_line_2: input.addressLine2 || null,
        landmark: input.landmark || null,
        city: input.city,
        state: input.state,
        pincode: input.pincode,
        payment_method: input.paymentMethod,
        payment_status: 'pending',
        subtotal: input.subtotal,
        delivery_fee: input.deliveryFee,
        total: input.total,
        order_status: 'pending',
        notes: input.notes || null,
      });

    if (orderError) {
      throw new Error(`Could not create order: ${orderError.message}`);
    }

    const orderItems = input.items.map((item) => ({
      order_id: orderId,
      product_variant_id: item.productVariantId,
      product_name_snapshot: item.productNameSnapshot,
      variant_snapshot: item.variantSnapshot,
      price_snapshot: item.priceSnapshot,
      quantity: item.quantity,
      total: item.total,
    }));

    const {error: itemsError} = await client.from('order_items').insert(orderItems);

    if (itemsError) {
      throw new Error(`Order was created, but items could not be saved: ${itemsError.message}`);
    }

    return createLocalOrderConfirmation(input, orderId, now);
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
    paymentStatus: 'pending',
    subtotal: input.subtotal,
    deliveryFee: input.deliveryFee,
    total: input.total,
    orderStatus: 'pending',
    notes: input.notes || undefined,
    createdAt: now,
    updatedAt: now,
  };
}
