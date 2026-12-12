import React, { useState } from 'react';
import {
  User as UserIcon,
  Settings,
  Bell,
  LogOut,
  ChevronRight,
  Sparkles,
  Camera,
  Check,
  X,
  Package,
  ShoppingBag,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { profileService } from '../services/profileService';
import { roomService } from '../services/roomService';

export const ProfilePage: React.FC = () => {
  const {
    user,
    updateUser,
    setCurrentPage,
    setIsLogoutModalOpen,
    unreadCount,
    cartItemCount,
  } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editEmail, setEditEmail] = useState(user?.email || '');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const recentCount = roomService.getRecentDesigns().length;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    try {
      const updated = await profileService.updateProfile(user.id, {
        name: editName,
        email: editEmail,
      });
      updateUser(updated);
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        setIsEditing(false);
      }, 1000);
    } catch (err: unknown) {
      console.warn('Failed to update profile:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-24 md:pb-16 space-y-8 animate-in fade-in duration-300">
      {/* Profile Header Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#F4EFEB] border border-[#E6DFD5] shadow-xs text-center relative overflow-hidden">
        <div className="relative inline-block mx-auto mb-4">
          <div className="w-24 h-24 rounded-full bg-[#E2D9CE] border-2 border-white shadow-md flex items-center justify-center text-3xl font-serif font-bold text-[#1E1B18]">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            aria-label="Change avatar"
            className="absolute bottom-0 right-0 p-2 rounded-full bg-[#1E1B18] text-white hover:bg-[#332F2A] shadow-md transition-colors"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>
        </div>

        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B18] tracking-tight">
          {user?.name || 'Studio Member'}
        </h1>
        <p className="text-xs sm:text-sm text-[#797167] mt-1">
          {user?.email || 'member@airspace.ai'}
        </p>

        <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/70 border border-[#E2D9CE] text-[11px] font-medium text-[#797167]">
          <Sparkles className="w-3 h-3 text-[#B28B67]" />
          <span>Member since {user?.memberSince || 'September 2026'}</span>
        </div>

        {/* Stats Row */}
        <div className="mt-6 pt-6 border-t border-[#E6DFD5] grid grid-cols-2 gap-4 text-center">
          <div>
            <div className="font-serif text-2xl font-bold text-[#1E1B18]">
              {recentCount}
            </div>
            <div className="text-[11px] font-medium text-[#797167] uppercase tracking-wider">
              Saved Designs
            </div>
          </div>
          <div>
            <div className="font-serif text-2xl font-bold text-[#1E1B18]">
              Standard
            </div>
            <div className="text-[11px] font-medium text-[#797167] uppercase tracking-wider">
              Studio Tier
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal / Form */}
      {isEditing && (
        <div className="p-6 rounded-3xl bg-white border border-[#E6DFD5] shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif text-lg font-bold text-[#1E1B18]">
              Edit Profile Details
            </h3>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="text-[#797167] hover:text-[#1E1B18]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#1E1B18] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2D9CE] text-sm text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#B28B67]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1E1B18] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2D9CE] text-sm text-[#1E1B18] focus:outline-none focus:ring-2 focus:ring-[#B28B67]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-[#797167] hover:text-[#1E1B18]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2 rounded-xl bg-[#1E1B18] text-white text-xs font-semibold hover:bg-[#332F2A] transition-all flex items-center gap-1.5"
              >
                {saveSuccess ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Saved</span>
                  </>
                ) : isSaving ? (
                  'Saving...'
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Profile Options List */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#797167] px-2">
          Account Actions
        </h3>

        <div className="rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] overflow-hidden divide-y divide-[#E6DFD5]">
          <button
            type="button"
            onClick={() => setCurrentPage('my_orders')}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-[#F4EFEB] transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <Package className="w-4 h-4 text-[#B28B67]" />
              <span className="text-sm font-semibold text-[#1E1B18]">My Orders</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
          </button>

          <button
            type="button"
            onClick={() => setCurrentPage('cart')}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-[#F4EFEB] transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-4 h-4 text-[#B28B67]" />
              <span className="text-sm font-semibold text-[#1E1B18]">Shopping Cart</span>
            </div>
            <div className="flex items-center gap-2">
              {cartItemCount > 0 && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#1E1B18] text-white">
                  {cartItemCount}
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-[#F4EFEB] transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <UserIcon className="w-4 h-4 text-[#797167]" />
              <span className="text-sm font-medium text-[#1E1B18]">Edit Profile</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
          </button>

          <button
            type="button"
            onClick={() => setCurrentPage('settings')}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-[#F4EFEB] transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <Settings className="w-4 h-4 text-[#797167]" />
              <span className="text-sm font-medium text-[#1E1B18]">Settings</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
          </button>

          <button
            type="button"
            onClick={() => setCurrentPage('notifications')}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-[#F4EFEB] transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <Bell className="w-4 h-4 text-[#797167]" />
              <span className="text-sm font-medium text-[#1E1B18]">Notifications</span>
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#B28B67] text-white">
                  {unreadCount}
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setIsLogoutModalOpen(true)}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-rose-50/70 transition-colors text-left group"
          >
            <div className="flex items-center gap-3 text-rose-700">
              <LogOut className="w-4 h-4" />
              <span className="text-sm font-medium">Logout</span>
            </div>
            <ChevronRight className="w-4 h-4 text-rose-300 group-hover:text-rose-600 transition-colors" />
          </button>
        </div>
      </div>
    </div>
  );
};
