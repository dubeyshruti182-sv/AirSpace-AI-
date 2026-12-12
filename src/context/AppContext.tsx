import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  User,
  AppPage,
  RoomTypeId,
  UploadedImage,
  DesignSession,
  Cart,
  Order,
} from '../types';
import { authService } from '../services/authService';
import { notificationService } from '../services/notificationService';
import { cartService } from '../services/cartService';

interface AppContextType {
  user: User | null;
  authLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updated: User) => void;
  currentPage: AppPage;
  setCurrentPage: (page: AppPage) => void;

  // Design flow state
  activeUpload: UploadedImage | null;
  setActiveUpload: (upload: UploadedImage | null) => void;
  selectedRoomType: RoomTypeId | null;
  setSelectedRoomType: (type: RoomTypeId | null) => void;
  designPrompt: string;
  setDesignPrompt: (prompt: string) => void;
  currentDesignSession: DesignSession | null;
  setCurrentDesignSession: (session: DesignSession | null) => void;

  // Furniture & Designer state
  selectedFurnitureId: string | null;
  setSelectedFurnitureId: (id: string | null) => void;
  navigateToFurnitureDetails: (id: string) => void;
  selectedDesignerId: string | null;
  setSelectedDesignerId: (id: string | null) => void;
  navigateToDesignerProfile: (id: string) => void;

  // Cart & Order state
  cart: Cart | null;
  cartLoading: boolean;
  cartItemCount: number;
  refreshCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<void>;
  updateCartQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  navigateToCart: () => void;
  navigateToCheckout: () => void;
  selectedOrderId: string | null;
  setSelectedOrderId: (id: string | null) => void;
  navigateToOrderDetails: (id: string) => void;
  navigateToMyOrders: () => void;
  lastConfirmedOrder: Order | null;
  setLastConfirmedOrder: (order: Order | null) => void;

  // UI states
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  isLogoutModalOpen: boolean;
  setIsLogoutModalOpen: (open: boolean) => void;
  unreadCount: number;
  refreshNotifications: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [activeUpload, setActiveUpload] = useState<UploadedImage | null>(null);
  const [selectedRoomType, setSelectedRoomType] = useState<RoomTypeId | null>(null);
  const [designPrompt, setDesignPrompt] = useState<string>('');
  const [currentDesignSession, setCurrentDesignSession] = useState<DesignSession | null>(null);

  // Furniture & Designer navigation
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(null);
  const [selectedDesignerId, setSelectedDesignerId] = useState<string | null>(null);

  // Cart & Orders
  const [cart, setCart] = useState<Cart | null>(null);
  const [cartLoading, setCartLoading] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [lastConfirmedOrder, setLastConfirmedOrder] = useState<Order | null>(null);

  // UI states
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshCart = useCallback(async () => {
    if (!authService.getAuthToken()) {
      setCart(null);
      return;
    }
    try {
      setCartLoading(true);
      const userCart = await cartService.getCart();
      setCart(userCart);
    } catch (err) {
      console.error('[AppContext] Failed to load cart:', err);
    } finally {
      setCartLoading(false);
    }
  }, []);

  useEffect(() => {
    const existing = authService.getCurrentUser();
    setUser(existing);
    setUnreadCount(notificationService.getUnreadCount());
    setAuthLoading(false);

    if (existing) {
      refreshCart();
    }
  }, [refreshCart]);

  const login = async (email: string, password: string) => {
    const loggedUser = await authService.login(email, password);
    setUser(loggedUser);
    setCurrentPage('home');
    await refreshCart();
  };

  const signUp = async (name: string, email: string, password: string) => {
    const newUser = await authService.signUp(name, email, password);
    setUser(newUser);
    setCurrentPage('home');
    await refreshCart();
  };

  const loginWithGoogle = async () => {
    const googleUser = await authService.loginWithGoogle();
    setUser(googleUser);
    setCurrentPage('home');
    await refreshCart();
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    setCart(null);
    setCurrentPage('home');
    setIsLogoutModalOpen(false);
    setIsDrawerOpen(false);
    setActiveUpload(null);
    setSelectedRoomType(null);
    setDesignPrompt('');
    setCurrentDesignSession(null);
    setSelectedFurnitureId(null);
    setSelectedDesignerId(null);
    setSelectedOrderId(null);
    setLastConfirmedOrder(null);
  };

  const updateUser = (updated: User) => {
    setUser(updated);
  };

  const refreshNotifications = () => {
    setUnreadCount(notificationService.getUnreadCount());
  };

  const navigateToFurnitureDetails = (id: string) => {
    setSelectedFurnitureId(id);
    setCurrentPage('furniture_details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToDesignerProfile = (id: string) => {
    setSelectedDesignerId(id);
    setCurrentPage('designer_profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cart operations
  const addToCart = async (productId: string, quantity = 1) => {
    try {
      const updatedCart = await cartService.addToCart(productId, quantity);
      setCart(updatedCart);
    } catch (error) {
      throw error;
    }
  };

  const updateCartQuantity = async (productId: string, quantity: number) => {
    try {
      const updatedCart = await cartService.updateQuantity(productId, quantity);
      setCart(updatedCart);
    } catch (error) {
      throw error;
    }
  };

  const removeFromCart = async (productId: string) => {
    try {
      const updatedCart = await cartService.removeItem(productId);
      setCart(updatedCart);
    } catch (error) {
      throw error;
    }
  };

  const navigateToCart = () => {
    setCurrentPage('cart');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToCheckout = () => {
    setCurrentPage('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToOrderDetails = (orderId: string) => {
    setSelectedOrderId(orderId);
    setCurrentPage('order_details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToMyOrders = () => {
    setCurrentPage('my_orders');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cartItemCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        login,
        signUp,
        loginWithGoogle,
        logout,
        updateUser,
        currentPage,
        setCurrentPage,
        activeUpload,
        setActiveUpload,
        selectedRoomType,
        setSelectedRoomType,
        designPrompt,
        setDesignPrompt,
        currentDesignSession,
        setCurrentDesignSession,
        selectedFurnitureId,
        setSelectedFurnitureId,
        navigateToFurnitureDetails,
        selectedDesignerId,
        setSelectedDesignerId,
        navigateToDesignerProfile,
        cart,
        cartLoading,
        cartItemCount,
        refreshCart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        navigateToCart,
        navigateToCheckout,
        selectedOrderId,
        setSelectedOrderId,
        navigateToOrderDetails,
        navigateToMyOrders,
        lastConfirmedOrder,
        setLastConfirmedOrder,
        isDrawerOpen,
        setIsDrawerOpen,
        isLogoutModalOpen,
        setIsLogoutModalOpen,
        unreadCount,
        refreshNotifications,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
