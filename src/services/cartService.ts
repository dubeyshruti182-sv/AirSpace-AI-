
import { Cart } from '../types';
import { authService } from './authService';

export const cartService = {

  // ====================================================
  // GET CART
  // ====================================================

  async getCart(): Promise<Cart> {

    const headers =
      await authService.getAuthHeaders();

    const res = await fetch('/api/cart', {
      method: 'GET',
      headers,
    });

    if (!res.ok) {

      const err =
        await res.json().catch(() => ({}));

      throw new Error(
        err.error ||
        `Failed to fetch cart (Status ${res.status})`
      );
    }

    const data =
      await res.json();

    return data.cart;
  },

  // ====================================================
  // ADD TO CART
  // ====================================================

  async addToCart(
    productId: string,
    quantity = 1
  ): Promise<Cart> {

    const headers =
      await authService.getAuthHeaders();

    const res = await fetch(
      '/api/cart/items',
      {
        method: 'POST',

        headers,

        body: JSON.stringify({
          productId,
          quantity,
        }),
      }
    );

    if (!res.ok) {

      const err =
        await res.json().catch(() => ({}));

      throw new Error(
        err.error ||
        `Failed to add item to cart (Status ${res.status})`
      );
    }

    const data =
      await res.json();

    return data.cart;
  },

  // ====================================================
  // UPDATE QUANTITY
  // ====================================================

  async updateQuantity(
    productId: string,
    quantity: number
  ): Promise<Cart> {

    const headers =
      await authService.getAuthHeaders();

    const res = await fetch(
      `/api/cart/items/${productId}`,
      {
        method: 'PATCH',

        headers,

        body: JSON.stringify({
          quantity,
        }),
      }
    );

    if (!res.ok) {

      const err =
        await res.json().catch(() => ({}));

      throw new Error(
        err.error ||
        `Failed to update cart (Status ${res.status})`
      );
    }

    const data =
      await res.json();

    return data.cart;
  },

  // ====================================================
  // REMOVE ITEM
  // ====================================================

  async removeItem(
    productId: string
  ): Promise<Cart> {

    const headers =
      await authService.getAuthHeaders();

    const res = await fetch(
      `/api/cart/items/${productId}`,
      {
        method: 'DELETE',

        headers,
      }
    );

    if (!res.ok) {

      const err =
        await res.json().catch(() => ({}));

      throw new Error(
        err.error ||
        `Failed to remove item from cart (Status ${res.status})`
      );
    }

    const data =
      await res.json();

    return data.cart;
  },
};

