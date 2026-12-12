import { Designer } from '../types';
import { ASSETS } from '../assets';

/**
 * Isolated development seed data for interior designers catalogue.
 * Separated cleanly from backend implementation so it can later connect to Firebase/MongoDB.
 */
const SEED_DESIGNERS: Designer[] = [
  {
    id: 'des_rahul_01',
    name: 'Rahul Sharma',
    profileImageUrl: ASSETS.designerRahul,
    location: 'Mumbai',
    experience: '8+ Years Experience',
    specializations: ['Modern', 'Luxury'],
    rating: 4.9,
    reviewCount: 124,
    about:
      'Rahul is a master of spatial proportions and tactile minimalism. Having designed high-end penthouses and boutique hospitality spaces across South Mumbai and Bandra, he specializes in bringing natural stone, architectural lighting, and bespoke Indian millwork into seamless harmony.',
    portfolio: [
      {
        id: 'port_01',
        title: 'Bandra Seaside Penthouse',
        category: 'Residential Penthouse',
        imageUrl: ASSETS.heroInterior,
        description: 'Double-height open living space celebrating natural coastal light and Italian travertine.',
      },
      {
        id: 'port_02',
        title: 'Juhu Minimalist Sanctuary',
        category: 'Private Residence',
        imageUrl: ASSETS.authBg,
        description: 'Monochromatic warm palette with custom curved bouclé seating and fluted limestone walls.',
      },
    ],
  },
  {
    id: 'des_ananya_02',
    name: 'Ananya Roy',
    profileImageUrl: ASSETS.designerAnanya,
    location: 'Bengaluru',
    experience: '6+ Years Experience',
    specializations: ['Japandi', 'Warm Organic'],
    rating: 4.9,
    reviewCount: 98,
    about:
      'Ananya blends Scandinavian functionalism with traditional Japanese wabi-sabi principles. Her projects emphasize zero-VOC breathable lime washes, FSC-certified white oak cabinetry, and lush biophilic indoor gardens that elevate everyday living into a restorative ritual.',
    portfolio: [
      {
        id: 'port_03',
        title: 'Indiranagar Urban Villa',
        category: 'Sustainable Villa',
        imageUrl: ASSETS.heroInterior,
        description: 'Biophilic courtyard home seamlessly connecting interior living rooms to shaded fern gardens.',
      },
      {
        id: 'port_04',
        title: 'Koramangala Executive Studio',
        category: 'Home Studio',
        imageUrl: ASSETS.authBg,
        description: 'Acoustic oak slat panels, ergonomic bespoke desks, and diffuse circadian illumination.',
      },
    ],
  },
  {
    id: 'des_vikram_03',
    name: 'Vikram Mehta',
    profileImageUrl: ASSETS.designerRahul,
    location: 'New Delhi',
    experience: '11+ Years Experience',
    specializations: ['Contemporary Classic', 'Luxury Estates'],
    rating: 4.8,
    reviewCount: 156,
    about:
      'With over a decade leading luxury residential transformations across Lutyens’ Delhi and Golf Links, Vikram crafts dignified modern classical residences that showcase rich walnut cabinetry, antique brass detailing, and curated international art collections.',
    portfolio: [
      {
        id: 'port_05',
        title: 'Chanakyapuri Heritage Suite',
        category: 'Luxury Suite',
        imageUrl: ASSETS.authBg,
        description: 'Refined transitional aesthetic pairing heritage high ceilings with contemporary Italian furnishings.',
      },
    ],
  },
];

export const designerService = {
  async getDesigners(): Promise<Designer[]> {
    await new Promise((resolve) => setTimeout(resolve, 150));
    return SEED_DESIGNERS;
  },

  async getDesignerById(id: string): Promise<Designer | null> {
    await new Promise((resolve) => setTimeout(resolve, 100));
    return SEED_DESIGNERS.find((d) => d.id === id) || null;
  },
};
