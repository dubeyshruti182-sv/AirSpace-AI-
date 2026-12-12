import React from 'react';
import { Menu, Bell, User as UserIcon, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Navbar: React.FC = () => {
  const {
    user,
    setIsDrawerOpen,
    setCurrentPage,
    currentPage,
    unreadCount,
    cartItemCount,
    navigateToCart,
  } = useApp();

  return (
    <header className="sticky top-0 z-30 w-full bg-[#FAF8F5]/90 backdrop-blur-md border-b border-[#E6DFD5] transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Left: Hamburger menu */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="w-10 h-10 flex items-center justify-center rounded-xl text-[#1E1B18] hover:bg-[#EFE9E2] active:scale-95 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B28B67]"
          >
            <Menu className="w-5 h-5" strokeWidth={1.8} />
          </button>

          {/* AirSpace AI branding */}
          <button
            type="button"
            onClick={() => setCurrentPage('home')}
            className="flex items-baseline gap-1.5 text-left group focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B28B67] rounded-lg p-1"
          >
            <span className="font-serif text-2xl font-bold tracking-tight text-[#1E1B18] group-hover:text-[#413B34] transition-colors">
              AirSpace
            </span>
            <span className="text-[11px] font-sans font-semibold tracking-widest text-[#B28B67] uppercase">
              AI
            </span>
          </button>
        </div>

        {/* Center Nav links on desktop for quick navigation */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#797167]">
          <button
            onClick={() => setCurrentPage('home')}
            className={`transition-colors hover:text-[#1E1B18] ${
              currentPage === 'home' ? 'text-[#1E1B18] font-semibold' : ''
            }`}
          >
            Home
          </button>
          <button
            onClick={() => setCurrentPage('design_upload')}
            className={`transition-colors hover:text-[#1E1B18] ${
              currentPage === 'design_upload' || currentPage === 'design_type'
                ? 'text-[#1E1B18] font-semibold'
                : ''
            }`}
          >
            Design Room
          </button>
          <button
            onClick={() => setCurrentPage('furniture')}
            className={`transition-colors hover:text-[#1E1B18] ${
              currentPage === 'furniture' || currentPage === 'furniture_details'
                ? 'text-[#1E1B18] font-semibold'
                : ''
            }`}
          >
            Furniture
          </button>
          <button
            onClick={() => setCurrentPage('designers')}
            className={`transition-colors hover:text-[#1E1B18] ${
              currentPage === 'designers' || currentPage === 'designer_profile'
                ? 'text-[#1E1B18] font-semibold'
                : ''
            }`}
          >
            Designers
          </button>
          <button
            onClick={() => setCurrentPage('settings')}
            className={`transition-colors hover:text-[#1E1B18] ${
              currentPage === 'settings' ? 'text-[#1E1B18] font-semibold' : ''
            }`}
          >
            Settings
          </button>
        </nav>

        {/* Right: Cart, Notification bell & User avatar */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Cart Icon Button */}
          <button
            type="button"
            onClick={navigateToCart}
            aria-label="View shopping cart"
            className={`relative w-10 h-10 flex items-center justify-center rounded-xl text-[#1E1B18] hover:bg-[#EFE9E2] active:scale-95 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B28B67] ${
              currentPage === 'cart' || currentPage === 'checkout' ? 'bg-[#EFE9E2]' : ''
            }`}
          >
            <ShoppingBag className="w-5 h-5" strokeWidth={1.8} />
            {cartItemCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1E1B18] text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                {cartItemCount > 99 ? '99+' : cartItemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCurrentPage('notifications')}
            aria-label="View notifications"
            className="relative w-10 h-10 flex items-center justify-center rounded-xl text-[#1E1B18] hover:bg-[#EFE9E2] active:scale-95 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B28B67]"
          >
            <Bell className="w-5 h-5" strokeWidth={1.8} />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#B28B67]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setCurrentPage('profile')}
            aria-label="Open profile"
            className="flex items-center gap-2 p-1 pl-1.5 rounded-full hover:bg-[#EFE9E2] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B28B67]"
          >
            <div className="w-8 h-8 rounded-full bg-[#E2D9CE] text-[#1E1B18] flex items-center justify-center font-medium text-xs border border-[#D5C9BC]">
              {user?.name ? (
                user.name.charAt(0).toUpperCase()
              ) : (
                <UserIcon className="w-4 h-4 text-[#797167]" />
              )}
            </div>
            {user?.name && (
              <span className="hidden sm:inline-block text-xs font-medium text-[#1E1B18] max-w-[120px] truncate">
                {user.name.split(' ')[0]}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
