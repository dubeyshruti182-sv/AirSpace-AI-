import React from 'react';
import { LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LogoutModal: React.FC = () => {
  const { isLogoutModalOpen, setIsLogoutModalOpen, logout } = useApp();

  if (!isLogoutModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dimmed backdrop */}
      <div
        className="fixed inset-0 bg-[#1E1B18]/50 backdrop-blur-xs transition-opacity"
        onClick={() => setIsLogoutModalOpen(false)}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-sm bg-[#FAF8F5] border border-[#E6DFD5] rounded-3xl p-6 shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-200">
        <div className="w-12 h-12 rounded-2xl bg-[#F4EFEB] border border-[#E6DFD5] flex items-center justify-center mb-4 text-[#1E1B18]">
          <LogOut className="w-6 h-6 text-[#B28B67]" />
        </div>

        <h3 className="font-serif text-2xl font-bold text-[#1E1B18] tracking-tight">
          Log Out
        </h3>
        <p className="text-sm text-[#797167] mt-2 leading-relaxed">
          Are you sure you want to end your session? Your generated designs and current changes will remain accessible upon return.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => setIsLogoutModalOpen(false)}
            className="w-full order-2 sm:order-1 px-4 py-3 rounded-xl border border-[#E6DFD5] text-sm font-medium text-[#1E1B18] hover:bg-[#EFE9E2] active:scale-[0.98] transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => logout()}
            className="w-full order-1 sm:order-2 px-4 py-3 rounded-xl bg-[#1E1B18] text-sm font-medium text-white hover:bg-[#332F2A] active:scale-[0.98] transition-all shadow-sm"
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
};
