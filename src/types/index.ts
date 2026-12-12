export type RoomTypeId =
  | 'living_room'
  | 'bedroom'
  | 'kitchen'
  | 'dining_room'
  | 'bathroom'
  | 'home_office'
  | 'outdoor'
  | 'other';

export interface RoomTypeOption {
  id: RoomTypeId;
  label: string;
  description: string;
  tagline: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  memberSince: string;
  authToken?: string;
}

export interface UploadedImage {
  previewUrl: string;
  fileName: string;
  fileSize?: string;
  file: File;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  imageUrl?: string;
  isProcessing?: boolean;
}

export interface DesignHistoryEntry {
  id: string;
  imageUrl: string;
  instruction: string;
  timestamp: string;
}

export interface DesignSession {
  id: string;
  designId?: string;
  title: string;
  roomType: RoomTypeId;
  originalImageUrl: string;
  currentImageUrl: string;
  history: DesignHistoryEntry[];
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'design' | 'system' | 'account' | 'order';
}

/* =========================================================
 * Furniture, Cart, Address & Order Data Models
 * ========================================================= */

export type FurnitureCategory =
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

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  formattedPrice?: string;
  category: FurnitureCategory;
  images: string[];
  imageUrl: string; // primary image
  material: string;
  color: string;
  dimensions: string;
  stock: number;
  rating: number;
  reviewCount: number;
  style?: string;
  deliveryInfo?: string;
  createdAt?: string;
}

export type Furniture = Product;

export interface CartItem {
  productId: string;
  quantity: number;
  price: number;
  product?: Product;
}

export interface Cart {
  userId: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  totalAmount: number;
  updatedAt: string;
}

export interface Address {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  addressLine: string;
  apartment?: string;
  area?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'cod_pending';
export type OrderStatus =
  | 'Order Placed'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  shippingAddress: Address;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  estimatedDelivery?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface DesignerPortfolioItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  description?: string;
}

export interface Designer {
  id: string;
  name: string;
  profileImageUrl: string;
  location: string;
  experience: string;
  specializations: string[];
  rating: number;
  reviewCount?: number;
  about: string;
  portfolio: DesignerPortfolioItem[];
}

export type AppPage =
  | 'home'
  | 'design_upload'
  | 'design_type'
  | 'ai_generating'
  | 'design_result'
  | 'modify_chat'
  | 'furniture'
  | 'furniture_details'
  | 'cart'
  | 'checkout'
  | 'order_confirmation'
  | 'my_orders'
  | 'order_details'
  | 'designers'
  | 'designer_profile'
  | 'profile'
  | 'settings'
  | 'notifications';

export type AuthMode = 'login' | 'signup' | 'forgot_password';
