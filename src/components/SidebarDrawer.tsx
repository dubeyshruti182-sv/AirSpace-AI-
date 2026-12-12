import React, { useEffect } from 'react';
import {
  X,
  User as UserIcon,
  Settings,
  Bell,
  LogOut,
  ChevronRight,
  Sparkles,
  Home,
  Armchair,
  Compass,
  Camera,
  ShoppingBag,
  Package,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppPage } from '../types';

export const SidebarDrawer: React.FC = () => {
  const {
    isDrawerOpen,
    setIsDrawerOpen,
    user,
    setCurrentPage,
    setIsLogoutModalOpen,
    unreadCount,
  } = useApp();

  // Close drawer on escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawerOpen) {
        setIsDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen, setIsDrawerOpen]);

  if (!isDrawerOpen) return null;

  const navigateTo = (page: AppPage) => {
    setCurrentPage(page);
    setIsDrawerOpen(false);
  };

  const handleLogoutClick = () => {
    setIsDrawerOpen(false);
    setIsLogoutModalOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Dimmed Backdrop */}
      <div
        className="absolute inset-0 bg-[#1E1B18]/40 backdrop-blur-sm transition-opacity duration-300"
        onClick={() => setIsDrawerOpen(false)}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div className="absolute inset-y-0 left-0 max-w-xs w-full bg-[#FAF8F5] border-r border-[#E6DFD5] shadow-2xl flex flex-col justify-between transform transition-transform duration-300 ease-out">
        {/* Top Header */}
        <div>
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6DFD5]">
            <div className="flex items-baseline gap-1.5">
              <span className="font-serif text-2xl font-bold tracking-tight text-[#1E1B18]">
                AirSpace
              </span>
              <span className="text-[11px] font-sans font-semibold tracking-widest text-[#B28B67] uppercase">
                AI
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsDrawerOpen(false)}
              className="w-9 h-9 flex items-center justify-center rounded-xl text-[#797167] hover:text-[#1E1B18] hover:bg-[#EFE9E2] transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Preview Snippet */}
          <div className="p-6 bg-[#F4EFEB] border-b border-[#E6DFD5]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#E2D9CE] border border-[#D5C9BC] flex items-center justify-center font-medium text-base text-[#1E1B18]">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-[#1E1B18] truncate">
                  {user?.name || 'Guest User'}
                </div>
                <div className="text-xs text-[#797167] truncate">
                  {user?.email || 'Not signed in'}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-4 space-y-1">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left text-sm font-medium text-[#1E1B18] hover:bg-[#F0EAE1] active:bg-[#EAE2D8] transition-colors"
            >
              <div className="flex items-center gap-3">
                <Home className="w-4 h-4 text-[#797167]" />
                <span>Home</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
            </button>

            <button
              type="button"
              onClick={() => navigateTo('design_upload')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left text-sm font-medium text-[#1E1B18] hover:bg-[#F0EAE1] active:bg-[#EAE2D8] transition-colors"
            >
              <div className="flex items-center gap-3">
                <Camera className="w-4 h-4 text-[#797167]" />
                <span>Design Room</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
            </button>

            <button
              type="button"
              onClick={() => navigateTo('furniture')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left text-sm font-medium text-[#1E1B18] hover:bg-[#F0EAE1] active:bg-[#EAE2D8] transition-colors"
            >
              <div className="flex items-center gap-3">
                <Armchair className="w-4 h-4 text-[#797167]" />
                <span>Furniture</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
            </button>

            <button
              type="button"
              onClick={() => navigateTo('cart')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left text-sm font-medium text-[#1E1B18] hover:bg-[#F0EAE1] active:bg-[#EAE2D8] transition-colors"
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4 text-[#797167]" />
                <span>Shopping Cart</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
            </button>

            <button
              type="button"
              onClick={() => navigateTo('my_orders')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left text-sm font-medium text-[#1E1B18] hover:bg-[#F0EAE1] active:bg-[#EAE2D8] transition-colors"
            >
              <div className="flex items-center gap-3">
                <Package className="w-4 h-4 text-[#797167]" />
                <span>My Orders</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
            </button>

            <button
              type="button"
              onClick={() => navigateTo('designers')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left text-sm font-medium text-[#1E1B18] hover:bg-[#F0EAE1] active:bg-[#EAE2D8] transition-colors"
            >
              <div className="flex items-center gap-3">
                <Compass className="w-4 h-4 text-[#797167]" />
                <span>Designers</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
            </button>

            <div className="pt-2 border-t border-[#E6DFD5]/60 my-1" />

            <button
              type="button"
              onClick={() => navigateTo('profile')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left text-sm font-medium text-[#1E1B18] hover:bg-[#F0EAE1] active:bg-[#EAE2D8] transition-colors"
            >
              <div className="flex items-center gap-3">
                <UserIcon className="w-4 h-4 text-[#797167]" />
                <span>Profile</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
            </button>

            <button
              type="button"
              onClick={() => navigateTo('settings')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left text-sm font-medium text-[#1E1B18] hover:bg-[#F0EAE1] active:bg-[#EAE2D8] transition-colors"
            >
              <div className="flex items-center gap-3">
                <Settings className="w-4 h-4 text-[#797167]" />
                <span>Settings</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
            </button>

            <button
              type="button"
              onClick={() => navigateTo('notifications')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left text-sm font-medium text-[#1E1B18] hover:bg-[#F0EAE1] active:bg-[#EAE2D8] transition-colors"
            >
              <div className="flex items-center gap-3">
                <Bell className="w-4 h-4 text-[#797167]" />
                <span>Notifications</span>
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#B28B67] text-white">
                    {unreadCount}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
              </div>
            </button>
          </nav>
        </div>

        {/* Bottom Drawer Actions */}
        <div className="p-4 border-t border-[#E6DFD5] space-y-2">
          <div className="px-4 py-3 rounded-xl bg-[#F4EFEB] border border-[#E6DFD5] mb-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#1E1B18]">
              <Sparkles className="w-3.5 h-3.5 text-[#B28B67]" />
              <span>AirSpace Pro Engine</span>
            </div>
            <p className="text-[11px] text-[#797167] mt-1 leading-relaxed">
              Spatial architectural layout generation ready for Gemini Vision.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogoutClick}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-sm font-medium text-rose-700 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};
