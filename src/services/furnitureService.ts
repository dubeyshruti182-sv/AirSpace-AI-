import { Product, FurnitureCategory } from '../types';

export const FURNITURE_CATEGORIES: { id: FurnitureCategory; label: string }[] = [
  { id: 'sofas', label: 'Sofas' },
  { id: 'beds', label: 'Beds' },
  { id: 'tables', label: 'Tables' },
  { id: 'chairs', label: 'Chairs' },
  { id: 'wardrobes', label: 'Wardrobes' },
  { id: 'tv_units', label: 'TV Units' },
  { id: 'lighting', label: 'Lighting' },
  { id: 'rugs', label: 'Rugs' },
  { id: 'curtains', label: 'Curtains' },
  { id: 'decor', label: 'Decor' },
  { id: 'plants', label: 'Plants' },
  { id: 'outdoor', label: 'Outdoor Furniture' },
];

export interface FurnitureFilterOptions {
  category?: string;
  search?: string;
  sort?: 'price_asc' | 'price_desc' | 'rating' | 'newest';
  minPrice?: number;
  maxPrice?: number;
}

export const furnitureService = {
  async getFurnitureList(
    options?: FurnitureFilterOptions | FurnitureCategory | 'all'
  ): Promise<Product[]> {
    try {
      const params = new URLSearchParams();

      if (typeof options === 'string') {
        if ((options as string) !== 'all') {
          params.append('category', options);
        }
      } else if (options && typeof options === 'object') {
        if (options.category && options.category !== 'all') {
          params.append('category', options.category);
        }
        if (options.search) {
          params.append('search', options.search);
        }
        if (options.sort) {
          params.append('sort', options.sort);
        }
        if (typeof options.minPrice === 'number' && !isNaN(options.minPrice)) {
          params.append('minPrice', options.minPrice.toString());
        }
        if (typeof options.maxPrice === 'number' && !isNaN(options.maxPrice)) {
          params.append('maxPrice', options.maxPrice.toString());
        }
      }

      const queryString = params.toString();
      const url = `/api/furniture${queryString ? `?${queryString}` : ''}`;
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Failed to fetch furniture (Status ${res.status})`);
      }
      const data = await res.json();
      return data.products || [];
    } catch (err) {
      console.error('[furnitureService] Error loading furniture list:', err);
      return [];
    }
  },

  async getFurnitureById(id: string): Promise<Product | null> {
    try {
      const res = await fetch(`/api/furniture/${id}`);
      if (!res.ok) {
        if (res.status === 404) return null;
        throw new Error(`Failed to fetch product (Status ${res.status})`);
      }
      const data = await res.json();
      return data.product || null;
    } catch (err) {
      console.error('[furnitureService] Error loading product details:', err);
      return null;
    }
  },

  getCategories(): { id: FurnitureCategory; label: string }[] {
    return FURNITURE_CATEGORIES;
  },

  /**
   * Prepared for future Gemini Room Design integration:
   * Real placement notice without faking
   */
  prepareAddToDesign(
    furnitureId: string,
    roomDesignTitle?: string
  ): { success: boolean; message: string } {
    return {
      success: true,
      message: `Furniture-to-room AI placement is coming soon. In upcoming releases, this piece will be placed directly into "${
        roomDesignTitle || 'your current AI room design'
      }" preserving spatial geometry.`,
    };
  },
};
