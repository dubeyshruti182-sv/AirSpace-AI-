import { Address } from '../types';
import { authService } from './authService';

export const addressService = {
  // ====================================================
  // GET ALL ADDRESSES
  // ====================================================

  async getAddresses(): Promise<Address[]> {
    try {
      // IMPORTANT:
      // getAuthHeaders() is async, so we MUST await it.
      const headers =
        await authService.getAuthHeaders();

      const res = await fetch('/api/addresses', {
        method: 'GET',
        headers,
      });

      if (!res.ok) {
        const err =
          await res.json().catch(() => ({}));

        throw new Error(
          err.error ||
          `Failed to fetch addresses (Status ${res.status})`
        );
      }

      const data = await res.json();

      return data.addresses || [];

    } catch (error) {
      console.error(
        '[AddressService] Failed to get addresses:',
        error
      );

      throw error;
    }
  },

  // ====================================================
  // ADD ADDRESS
  // ====================================================

  async addAddress(
    addressData: Omit<Address, 'id' | 'userId'>
  ): Promise<Address> {
    try {
      // Get Firebase authentication headers
      const headers =
        await authService.getAuthHeaders();

      const res = await fetch('/api/addresses', {
        method: 'POST',

        headers,

        body: JSON.stringify(addressData),
      });

      if (!res.ok) {
        const err =
          await res.json().catch(() => ({}));

        throw new Error(
          err.error ||
          `Failed to save address (Status ${res.status})`
        );
      }

      const data = await res.json();

      return data.address;

    } catch (error) {
      console.error(
        '[AddressService] Failed to add address:',
        error
      );

      throw error;
    }
  },

  // ====================================================
  // UPDATE ADDRESS
  // ====================================================

  async updateAddress(
    id: string,
    addressData: Partial<Address>
  ): Promise<Address> {
    try {
      // Get Firebase authentication headers
      const headers =
        await authService.getAuthHeaders();

      const res = await fetch(
        `/api/addresses/${id}`,
        {
          method: 'PATCH',

          headers,

          body: JSON.stringify(addressData),
        }
      );

      if (!res.ok) {
        const err =
          await res.json().catch(() => ({}));

        throw new Error(
          err.error ||
          `Failed to update address (Status ${res.status})`
        );
      }

      const data = await res.json();

      return data.address;

    } catch (error) {
      console.error(
        '[AddressService] Failed to update address:',
        error
      );

      throw error;
    }
  },

  // ====================================================
  // DELETE ADDRESS
  // ====================================================

  async deleteAddress(
    id: string
  ): Promise<void> {
    try {
      // Get Firebase authentication headers
      const headers =
        await authService.getAuthHeaders();

      const res = await fetch(
        `/api/addresses/${id}`,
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
          `Failed to delete address (Status ${res.status})`
        );
      }

    } catch (error) {
      console.error(
        '[AddressService] Failed to delete address:',
        error
      );

      throw error;
    }
  },
};