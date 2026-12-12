import React from 'react';
import { Home, Sparkles, Armchair, Compass, User as UserIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const MobileBottomNav: React.FC = () => {
  const { currentPage, setCurrentPage } = useApp();

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-t border-[#E6DFD5] px-2 py-1 shadow-lg">
      <nav className="flex items-center justify-around max-w-md mx-auto h-14">
        {/* Home Tab */}
        <button
          type="button"
          onClick={() => setCurrentPage('home')}
          className={`flex flex-col items-center justify-center min-w-[56px] min-h-[46px] px-2 py-1 rounded-xl transition-all ${
            currentPage === 'home'
              ? 'text-[#1E1B18]'
              : 'text-[#797167] hover:text-[#1E1B18]'
          }`}
        >
          <div className="relative">
            <Home
              className="w-5 h-5 transition-transform"
              strokeWidth={currentPage === 'home' ? 2.2 : 1.8}
            />
            {currentPage === 'home' && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#B28B67] rounded-full" />
            )}
          </div>
          <span className="text-[10px] font-medium tracking-tight mt-0.5">
            Home
          </span>
        </button>

        {/* Design Room Tab */}
        <button
          type="button"
          onClick={() => setCurrentPage('design_upload')}
          className={`flex flex-col items-center justify-center min-w-[56px] min-h-[46px] px-2 py-1 rounded-xl transition-all ${
            currentPage === 'design_upload' || currentPage === 'design_type'
              ? 'text-[#1E1B18]'
              : 'text-[#797167] hover:text-[#1E1B18]'
          }`}
        >
          <div className="relative">
            <Sparkles
              className="w-5 h-5 transition-transform"
              strokeWidth={
                currentPage === 'design_upload' || currentPage === 'design_type'
                  ? 2.2
                  : 1.8
              }
            />
            {(currentPage === 'design_upload' || currentPage === 'design_type') && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#B28B67] rounded-full" />
            )}
          </div>
          <span className="text-[10px] font-medium tracking-tight mt-0.5">
            Design
          </span>
        </button>

        {/* Furniture Tab */}
        <button
          type="button"
          onClick={() => setCurrentPage('furniture')}
          className={`flex flex-col items-center justify-center min-w-[56px] min-h-[46px] px-2 py-1 rounded-xl transition-all ${
            currentPage === 'furniture' || currentPage === 'furniture_details'
              ? 'text-[#1E1B18]'
              : 'text-[#797167] hover:text-[#1E1B18]'
          }`}
        >
          <div className="relative">
            <Armchair
              className="w-5 h-5 transition-transform"
              strokeWidth={
                currentPage === 'furniture' || currentPage === 'furniture_details'
                  ? 2.2
                  : 1.8
              }
            />
            {(currentPage === 'furniture' || currentPage === 'furniture_details') && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#B28B67] rounded-full" />
            )}
          </div>
          <span className="text-[10px] font-medium tracking-tight mt-0.5">
            Furniture
          </span>
        </button>

        {/* Designers Tab */}
        <button
          type="button"
          onClick={() => setCurrentPage('designers')}
          className={`flex flex-col items-center justify-center min-w-[56px] min-h-[46px] px-2 py-1 rounded-xl transition-all ${
            currentPage === 'designers' || currentPage === 'designer_profile'
              ? 'text-[#1E1B18]'
              : 'text-[#797167] hover:text-[#1E1B18]'
          }`}
        >
          <div className="relative">
            <Compass
              className="w-5 h-5 transition-transform"
              strokeWidth={
                currentPage === 'designers' || currentPage === 'designer_profile'
                  ? 2.2
                  : 1.8
              }
            />
            {(currentPage === 'designers' || currentPage === 'designer_profile') && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#B28B67] rounded-full" />
            )}
          </div>
          <span className="text-[10px] font-medium tracking-tight mt-0.5">
            Designers
          </span>
        </button>

        {/* Profile Tab */}
        <button
          type="button"
          onClick={() => setCurrentPage('profile')}
          className={`flex flex-col items-center justify-center min-w-[56px] min-h-[46px] px-2 py-1 rounded-xl transition-all ${
            currentPage === 'profile'
              ? 'text-[#1E1B18]'
              : 'text-[#797167] hover:text-[#1E1B18]'
          }`}
        >
          <div className="relative">
            <UserIcon
              className="w-5 h-5 transition-transform"
              strokeWidth={currentPage === 'profile' ? 2.2 : 1.8}
            />
            {currentPage === 'profile' && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#B28B67] rounded-full" />
            )}
          </div>
          <span className="text-[10px] font-medium tracking-tight mt-0.5">
            Profile
          </span>
        </button>
      </nav>
    </div>
  );
};
