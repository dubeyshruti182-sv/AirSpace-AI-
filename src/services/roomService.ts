import { RoomTypeId, RoomTypeOption, DesignSession } from '../types';

const RECENT_DESIGNS_KEY = 'airspace_recent_designs';

export const ROOM_TYPES: RoomTypeOption[] = [
  {
    id: 'living_room',
    label: 'Living Room',
    description: 'Lounge areas, entertaining spaces, and family seating',
    tagline: 'Warm textures & architectural seating',
  },
  {
    id: 'bedroom',
    label: 'Bedroom',
    description: 'Primary suites, guest bedrooms, and quiet retreats',
    tagline: 'Tactile linens & restful illumination',
  },
  {
    id: 'kitchen',
    label: 'Kitchen',
    description: 'Culinary spaces, cabinetry, islands, and breakfast nooks',
    tagline: 'Honed stone & bespoke millwork',
  },
  {
    id: 'dining_room',
    label: 'Dining Room',
    description: 'Formal dining, banquet seating, and entertaining zones',
    tagline: 'Sculptural tables & ambient pendant lighting',
  },
  {
    id: 'bathroom',
    label: 'Bathroom',
    description: 'En-suite baths, powder rooms, and spa sanctuaries',
    tagline: 'Travertine finishes & minimalist fixtures',
  },
  {
    id: 'home_office',
    label: 'Home Office',
    description: 'Study spaces, executive desks, and library alcoves',
    tagline: 'Ergonomic proportion & focused serenity',
  },
  {
    id: 'outdoor',
    label: 'Garden / Outdoor',
    description: 'Patios, sunrooms, verandas, and landscape terraces',
    tagline: 'Natural teak & seamless indoor-outdoor flow',
  },
  {
    id: 'other',
    label: 'Other Space',
    description: 'Foyers, hallways, stairwells, and custom studios',
    tagline: 'Tailored architectural reimagining',
  },
];

export const roomService = {
  getRoomTypes(): RoomTypeOption[] {
    return ROOM_TYPES;
  },

  getRoomTypeLabel(id: RoomTypeId): string {
    const found = ROOM_TYPES.find((r) => r.id === id);
    return found ? found.label : 'Custom Space';
  },

  getRecentDesigns(): DesignSession[] {
    try {
      const data = localStorage.getItem(RECENT_DESIGNS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveRecentDesign(design: DesignSession): void {
    try {
      const existing = this.getRecentDesigns();
      const filtered = existing.filter((d) => d.id !== design.id);
      const updated = [design, ...filtered].slice(0, 10);
      localStorage.setItem(RECENT_DESIGNS_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to persist design session:', e);
    }
  },

  getDesignById(id: string): DesignSession | null {
    const list = this.getRecentDesigns();
    return list.find((d) => d.id === id) || null;
  },

  deleteDesign(id: string): void {
    try {
      const existing = this.getRecentDesigns();
      const updated = existing.filter((d) => d.id !== id);
      localStorage.setItem(RECENT_DESIGNS_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to delete design session:', e);
    }
  },
};
