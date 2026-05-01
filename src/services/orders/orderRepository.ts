import type {CreateOrderInput, Order} from '../../types';

export interface OrderRepository {
  createGuestOrder(input: CreateOrderInput): Promise<Order>;
  listRecentOrders(): Promise<Order[]>;
}

const orders: Order[] = [];

export const orderRepository: OrderRepository = {
  async createGuestOrder(input) {
    const now = new Date().toISOString();
    const order: Order = {
      id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      customerName: input.customerName,
      phone: input.phone,
      addressLine1: input.addressLine1,
      addressLine2: input.addressLine2,
      landmark: input.landmark,
      city: input.city,
      state: input.state,
      pincode: input.pincode,
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentMethod === 'cod' ? 'pending' : 'pending',
      subtotal: input.subtotal,
      deliveryFee: input.deliveryFee,
      total: input.total,
      orderStatus: 'pending',
      notes: input.notes,
      createdAt: now,
      updatedAt: now,
    };

    orders.unshift(order);
    return order;
  },

  async listRecentOrders() {
    return orders;
  },
};
