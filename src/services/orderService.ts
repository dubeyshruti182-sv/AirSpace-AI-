import { Order, PaymentMethod } from '../types';
import { authService } from './authService';

export const orderService = {

  // ====================================================
  // CREATE ORDER
  // ====================================================

  async createOrder(
    addressId: string,
    paymentMethod: PaymentMethod
  ): Promise<Order> {
    try {
      const headers =
        await authService.getAuthHeaders();

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          addressId,
          paymentMethod,
        }),
      });

      if (!res.ok) {
        const err =
          await res.json().catch(() => ({}));

        throw new Error(
          err.error ||
          `Failed to create order (Status ${res.status})`
        );
      }

      const data = await res.json();

      return data.order;

    } catch (error) {
      console.error(
        '[OrderService] Failed to create order:',
        error
      );

      throw error;
    }
  },

  // ====================================================
  // GET ALL ORDERS
  // ====================================================

  async getOrders(): Promise<Order[]> {
    try {
      const headers =
        await authService.getAuthHeaders();

      const res = await fetch('/api/orders', {
        method: 'GET',
        headers,
      });

      if (!res.ok) {
        const err =
          await res.json().catch(() => ({}));

        throw new Error(
          err.error ||
          `Failed to fetch orders (Status ${res.status})`
        );
      }

      const data = await res.json();

      return data.orders || [];

    } catch (error) {
      console.error(
        '[OrderService] Failed to fetch orders:',
        error
      );

      throw error;
    }
  },

  // ====================================================
  // GET ORDER BY ID
  // ====================================================

  async getOrderById(
    id: string
  ): Promise<Order | null> {
    try {
      const headers =
        await authService.getAuthHeaders();

      const res = await fetch(
        `/api/orders/${id}`,
        {
          method: 'GET',
          headers,
        }
      );

      if (!res.ok) {
        if (res.status === 404) {
          return null;
        }

        const err =
          await res.json().catch(() => ({}));

        throw new Error(
          err.error ||
          `Failed to fetch order details (Status ${res.status})`
        );
      }

      const data = await res.json();

      return data.order || null;

    } catch (error) {
      console.error(
        '[OrderService] Failed to fetch order:',
        error
      );

      throw error;
    }
  },

  // ====================================================
  // CANCEL ORDER
  // ====================================================

  async cancelOrder(
    id: string
  ): Promise<Order> {
    try {
      const headers =
        await authService.getAuthHeaders();

      const res = await fetch(
        `/api/orders/${id}/cancel`,
        {
          method: 'PATCH',
          headers,
        }
      );

      if (!res.ok) {
        const err =
          await res.json().catch(() => ({}));

        throw new Error(
          err.error ||
          `Failed to cancel order (Status ${res.status})`
        );
      }

      const data = await res.json();

      return data.order;

    } catch (error) {
      console.error(
        '[OrderService] Failed to cancel order:',
        error
      );

      throw error;
    }
  },
};