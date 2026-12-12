export interface ServerProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  formattedPrice?: string;
  category:
    | 'sofas'
    | 'beds'
    | 'tables'
    | 'chairs'
    | 'wardrobes'
    | 'tv_units'
    | 'lighting'
    | 'rugs'
    | 'curtains'
    | 'decor'
    | 'plants'
    | 'outdoor';
  images: string[];
  imageUrl: string;
  material: string;
  color: string;
  dimensions: string;
  stock: number;
  rating: number;
  reviewCount: number;
  style: string;
  deliveryInfo: string;
  createdAt: string;
}

// Development Seed Products - separated clearly from production DB logic so it can later come from MongoDB
const INITIAL_PRODUCTS: ServerProduct[] = [
  {
    id: 'furn_sofa_01',
    name: 'Modern 3-Seater Sofa',
    description:
      'Curved sculptural three-seater sofa crafted with textured Italian bouclé upholstery and an internal kiln-dried hardwood frame. Offers deep, cloud-like ergonomic comfort with tailored French seams.',
    price: 24999,
    formattedPrice: '₹24,999',
    category: 'sofas',
    images: [
      '/src/assets/images/furniture_sofa_1790444442378.jpg',
      '/src/assets/images/hero_room_interior_1790443154300.jpg',
    ],
    imageUrl: '/src/assets/images/furniture_sofa_1790444442378.jpg',
    material: 'Textured Bouclé & Kiln-Dried Oak',
    color: 'Oatmeal Warm Cream',
    dimensions: '220 cm (W) x 95 cm (D) x 76 cm (H)',
    stock: 12,
    rating: 4.9,
    reviewCount: 142,
    style: 'Modern • Living Room',
    deliveryInfo: 'White-glove delivery & room assembly within 3-5 business days',
    createdAt: '2026-08-15T10:00:00.000Z',
  },
  {
    id: 'furn_bed_01',
    name: 'Kyoto Low Platform Bed',
    description:
      'Low-slung minimalist platform bed inspired by traditional Japanese joinery. Features a solid European white oak frame with an upholstered natural linen inset headboard for peaceful restful nights.',
    price: 42500,
    formattedPrice: '₹42,500',
    category: 'beds',
    images: [
      '/src/assets/images/furniture_bed_1790444459379.jpg',
      '/src/assets/images/auth_luxury_living_room_1790443141049.jpg',
    ],
    imageUrl: '/src/assets/images/furniture_bed_1790444459379.jpg',
    material: 'Solid European White Oak & Belgian Linen',
    color: 'Natural Muted Oak & Ecru',
    dimensions: '198 cm (W) x 218 cm (L) x 82 cm (H)',
    stock: 8,
    rating: 4.8,
    reviewCount: 96,
    style: 'Japandi • Bedroom',
    deliveryInfo: 'White-glove delivery & room assembly within 4-6 business days',
    createdAt: '2026-08-20T10:00:00.000Z',
  },
  {
    id: 'furn_table_01',
    name: 'Honed Travertine Coffee Table',
    description:
      'Architectural coffee table sculpted from genuine Italian porous travertine stone. The fluted cylindrical pedestal provides grounded weight while the organic chamfered edge softens the silhouette.',
    price: 18999,
    formattedPrice: '₹18,999',
    category: 'tables',
    images: ['/src/assets/images/furniture_table_1790444481547.jpg'],
    imageUrl: '/src/assets/images/furniture_table_1790444481547.jpg',
    material: 'Natural Italian Honed Travertine',
    color: 'Warm Sandstone',
    dimensions: '110 cm (Diameter) x 38 cm (H)',
    stock: 15,
    rating: 4.9,
    reviewCount: 88,
    style: 'Contemporary Minimal • Living Room',
    deliveryInfo: 'White-glove delivery within 2-4 business days',
    createdAt: '2026-08-22T10:00:00.000Z',
  },
  {
    id: 'furn_chair_01',
    name: 'Aria Sculptural Lounge Chair',
    description:
      'Statement occasional chair uniting sweeping solid walnut arms with dense, tactile bouclé cushioning. Perfectly proportioned for reading corners, formal living areas, or study alcoves.',
    price: 14500,
    formattedPrice: '₹14,500',
    category: 'chairs',
    images: ['/src/assets/images/furniture_chair_1790444497181.jpg'],
    imageUrl: '/src/assets/images/furniture_chair_1790444497181.jpg',
    material: 'American Walnut & Tactile Bouclé',
    color: 'Deep Walnut & Warm Taupe',
    dimensions: '78 cm (W) x 84 cm (D) x 72 cm (H)',
    stock: 18,
    rating: 4.7,
    reviewCount: 64,
    style: 'Mid-Century Modern • Seating',
    deliveryInfo: 'Standard secure courier delivery within 3-5 business days',
    createdAt: '2026-08-25T10:00:00.000Z',
  },
  {
    id: 'furn_wardrobe_01',
    name: 'Milano Fluted Oak Wardrobe',
    description:
      'Full-height architectural wardrobe featuring subtle fluted oak door fronts, concealed soft-close German hinges, and integrated motion-sensor warm LED internal wardrobe lighting.',
    price: 58000,
    formattedPrice: '₹58,000',
    category: 'wardrobes',
    images: ['/src/assets/images/furniture_bed_1790444459379.jpg'],
    imageUrl: '/src/assets/images/furniture_bed_1790444459379.jpg',
    material: 'Fluted White Oak Veneer & Brushed Brass Hardware',
    color: 'Natural Smoked Oak',
    dimensions: '180 cm (W) x 62 cm (D) x 220 cm (H)',
    stock: 5,
    rating: 4.9,
    reviewCount: 42,
    style: 'Modern Luxury • Storage',
    deliveryInfo: 'White-glove scheduled delivery with carpenter installation',
    createdAt: '2026-08-28T10:00:00.000Z',
  },
  {
    id: 'furn_tv_unit_01',
    name: 'Atelier Fluted Oak Floating TV Unit',
    description:
      'Wall-mounted minimalist media console featuring seamless tambour fluted oak doors, internal cable management conduit, and a honed natural beige travertine top inlay.',
    price: 26500,
    formattedPrice: '₹26,500',
    category: 'tv_units',
    images: [
      '/src/assets/images/furniture_tv_unit_1790445144276.jpg',
      '/src/assets/images/hero_room_interior_1790443154300.jpg',
    ],
    imageUrl: '/src/assets/images/furniture_tv_unit_1790445144276.jpg',
    material: 'Solid White Oak & Natural Marble Inlay',
    color: 'Warm Nordic Oak',
    dimensions: '200 cm (W) x 40 cm (D) x 32 cm (H)',
    stock: 10,
    rating: 4.8,
    reviewCount: 53,
    style: 'Modern Architectural • Living Room',
    deliveryInfo: 'Includes heavy-duty wall anchor kit and professional installation',
    createdAt: '2026-09-01T10:00:00.000Z',
  },
  {
    id: 'furn_light_01',
    name: 'Aura Bronze Floor Lamp',
    description:
      'Slender champagne bronze architectural floor luminaire with a hand-blown frosted glass sphere. Emits warm 2700K ambient illumination with continuous stepless touch-dimming.',
    price: 8999,
    formattedPrice: '₹8,999',
    category: 'lighting',
    images: ['/src/assets/images/furniture_light_1790444512345.jpg'],
    imageUrl: '/src/assets/images/furniture_light_1790444512345.jpg',
    material: 'Brushed Champagne Bronze & Opal Glass',
    color: 'Champagne Bronze',
    dimensions: '32 cm (Base) x 165 cm (H)',
    stock: 22,
    rating: 4.9,
    reviewCount: 112,
    style: 'Architectural • Lighting',
    deliveryInfo: 'Carefully packaged glass shipping with 3 business day transit',
    createdAt: '2026-09-02T10:00:00.000Z',
  },
  {
    id: 'furn_rug_01',
    name: 'Nomad Hand-Knotted Wool Rug',
    description:
      'High-pile organic wool rug hand-knotted by master artisans using un-dyed New Zealand wool. Subtle tonal variations add grounded warmth and natural acoustic dampening to any room.',
    price: 16200,
    formattedPrice: '₹16,200',
    category: 'rugs',
    images: ['/src/assets/images/furniture_table_1790444481547.jpg'],
    imageUrl: '/src/assets/images/furniture_table_1790444481547.jpg',
    material: '100% Un-dyed New Zealand Wool',
    color: 'Natural Oatmeal & Soft Gray',
    dimensions: '240 cm (W) x 300 cm (L)',
    stock: 14,
    rating: 4.8,
    reviewCount: 75,
    style: 'Organic Modern • Floor',
    deliveryInfo: 'Rolled protective shipment with anti-slip organic underlay included',
    createdAt: '2026-09-05T10:00:00.000Z',
  },
  {
    id: 'furn_curtain_01',
    name: 'Sheer Belgian Linen Drapes',
    description:
      'Floor-to-ceiling semi-sheer Belgian flax linen window treatments that soften harsh sunlight into luminous ambient radiance while preserving daylight privacy.',
    price: 6499,
    formattedPrice: '₹6,499',
    category: 'curtains',
    images: ['/src/assets/images/hero_room_interior_1790443154300.jpg'],
    imageUrl: '/src/assets/images/hero_room_interior_1790443154300.jpg',
    material: '100% Washed Belgian Flax Linen',
    color: 'Raw Alabaster',
    dimensions: '140 cm (W) x 275 cm (L) per panel (Set of 2)',
    stock: 30,
    rating: 4.7,
    reviewCount: 89,
    style: 'Minimal • Window',
    deliveryInfo: 'Direct express dispatch within 48 hours',
    createdAt: '2026-09-08T10:00:00.000Z',
  },
  {
    id: 'furn_decor_01',
    name: 'Brutalist Travertine Vessel',
    description:
      'Hand-carved monolithic decorative centerpiece bowl showcasing the raw crystalline cavities of natural Turkish travertine. An architectural accent for tables and mantels.',
    price: 3499,
    formattedPrice: '₹3,499',
    category: 'decor',
    images: ['/src/assets/images/furniture_table_1790444481547.jpg'],
    imageUrl: '/src/assets/images/furniture_table_1790444481547.jpg',
    material: 'Solid Hand-Honed Travertine',
    color: 'Warm Beige',
    dimensions: '35 cm (Diameter) x 12 cm (H)',
    stock: 25,
    rating: 4.9,
    reviewCount: 130,
    style: 'Sculptural • Accent',
    deliveryInfo: 'Shock-proof boxed delivery within 2-3 business days',
    createdAt: '2026-09-10T10:00:00.000Z',
  },
  {
    id: 'furn_plant_01',
    name: 'Ficus Lyrata in Terracotta Planter',
    description:
      'Mature standard Fiddle Leaf Fig tree potted in a hand-thrown porous terracotta vessel with drainage tray. Adds vibrant organic height and air purification to airy interiors.',
    price: 4999,
    formattedPrice: '₹4,999',
    category: 'plants',
    images: ['/src/assets/images/hero_room_interior_1790443154300.jpg'],
    imageUrl: '/src/assets/images/hero_room_interior_1790443154300.jpg',
    material: 'Living Botanical & Tuscan Terracotta',
    color: 'Deep Green & Weathered Clay',
    dimensions: '50 cm (Pot) x 175 cm (Total Height)',
    stock: 16,
    rating: 4.8,
    reviewCount: 62,
    style: 'Botanical • Greenery',
    deliveryInfo: 'Climate-controlled botanical courier delivery with plant care guide',
    createdAt: '2026-09-12T10:00:00.000Z',
  },
  {
    id: 'furn_outdoor_01',
    name: 'Solstice Teak Outdoor Lounge Chair',
    description:
      'Architectural low-profile outdoor lounge chair sculpted from grade-A sustainably harvested teak with quick-dry reticulated foam cushions wrapped in UV-resistant Sunbrella canvas.',
    price: 21999,
    formattedPrice: '₹21,999',
    category: 'outdoor',
    images: [
      '/src/assets/images/furniture_outdoor_1790445156181.jpg',
      '/src/assets/images/hero_room_interior_1790443154300.jpg',
    ],
    imageUrl: '/src/assets/images/furniture_outdoor_1790445156181.jpg',
    material: 'FSC Grade-A Teak & Sunbrella Fabric',
    color: 'Golden Teak & Sand Linen',
    dimensions: '88 cm (W) x 96 cm (D) x 68 cm (H)',
    stock: 9,
    rating: 4.9,
    reviewCount: 47,
    style: 'Quiet Luxury • Outdoor',
    deliveryInfo: 'Weatherproof all-weather crate delivery within 3-5 business days',
    createdAt: '2026-09-14T10:00:00.000Z',
  },
];

class ProductRepository {
  private products: ServerProduct[];

  constructor() {
    this.products = [...INITIAL_PRODUCTS];
  }

  getAll(options?: {
    category?: string;
    search?: string;
    sort?: 'price_asc' | 'price_desc' | 'rating' | 'newest';
    minPrice?: number;
    maxPrice?: number;
  }): ServerProduct[] {
    let result = [...this.products];

    if (options?.category && options.category !== 'all') {
      result = result.filter(
        (p) => p.category.toLowerCase() === options.category!.toLowerCase()
      );
    }

    if (options?.search && options.search.trim()) {
      const q = options.search.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q) ||
          p.color.toLowerCase().includes(q) ||
          p.style.toLowerCase().includes(q)
      );
    }

    if (typeof options?.minPrice === 'number' && !isNaN(options.minPrice)) {
      result = result.filter((p) => p.price >= options.minPrice!);
    }

    if (typeof options?.maxPrice === 'number' && !isNaN(options.maxPrice)) {
      result = result.filter((p) => p.price <= options.maxPrice!);
    }

    if (options?.sort) {
      if (options.sort === 'price_asc') {
        result.sort((a, b) => a.price - b.price);
      } else if (options.sort === 'price_desc') {
        result.sort((a, b) => b.price - a.price);
      } else if (options.sort === 'rating') {
        result.sort((a, b) => b.rating - a.rating);
      } else if (options.sort === 'newest') {
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }
    }

    return result;
  }

  getById(id: string): ServerProduct | null {
    return this.products.find((p) => p.id === id) || null;
  }

  hasSufficientStock(id: string, requestedQuantity: number): boolean {
    const product = this.getById(id);
    if (!product) return false;
    return product.stock >= requestedQuantity;
  }

  decreaseStock(id: string, quantity: number): boolean {
    const product = this.getById(id);
    if (!product || product.stock < quantity) return false;
    product.stock -= quantity;
    return true;
  }

  increaseStock(id: string, quantity: number): void {
    const product = this.getById(id);
    if (product) {
      product.stock += quantity;
    }
  }
}

export const productRepository = new ProductRepository();
