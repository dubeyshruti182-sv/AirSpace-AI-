import React, { useState } from 'react';
import {
  ArrowLeft,
  Lock,
  User as UserIcon,
  Bell,
  Sun,
  Shield,
  FileText,
  Info,
  Check,
  ChevronRight,
  X,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { profileService } from '../services/profileService';

export const SettingsPage: React.FC = () => {
  const { user, updateUser, setCurrentPage } = useApp();

  // Settings states
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [appearanceTheme, setAppearanceTheme] = useState<'warm' | 'light' | 'dark'>('warm');

  // Modal states
  const [activeModal, setActiveModal] = useState<'profile' | 'password' | 'privacy' | 'terms' | 'about' | null>(null);

  // Edit Profile form
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await profileService.updatePassword(user?.id || 'usr', currentPassword, newPassword);
      setPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        setPasswordSuccess(false);
        setActiveModal(null);
      }, 1500);
    } catch (err: unknown) {
      setPasswordError(err instanceof Error ? err.message : 'Failed to update password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const updated = await profileService.updateProfile(user.id, { name, email });
    updateUser(updated);
    setActiveModal(null);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-24 md:pb-16 space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <button
          type="button"
          onClick={() => setCurrentPage('home')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#797167] hover:text-[#1E1B18] transition-colors mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>
        <h1 className="font-serif text-3xl font-bold tracking-tight text-[#1E1B18]">
          Settings
        </h1>
        <p className="text-xs sm:text-sm text-[#797167]">
          Manage account security, styling preferences, and legal policies.
        </p>
      </div>

      {/* ========================================= */}
      {/* SECTION 1: ACCOUNT */}
      {/* ========================================= */}
      <div className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#797167] px-1">
          Account
        </h2>
        <div className="rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] overflow-hidden divide-y divide-[#E6DFD5]">
          <button
            type="button"
            onClick={() => setActiveModal('profile')}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-[#F4EFEB] transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <UserIcon className="w-4 h-4 text-[#797167]" />
              <div>
                <div className="text-sm font-medium text-[#1E1B18]">Edit Profile</div>
                <div className="text-xs text-[#797167]">{user?.name} · {user?.email}</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setPasswordError(null);
              setPasswordSuccess(false);
              setActiveModal('password');
            }}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-[#F4EFEB] transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <Lock className="w-4 h-4 text-[#797167]" />
              <div>
                <div className="text-sm font-medium text-[#1E1B18]">Change Password</div>
                <div className="text-xs text-[#797167]">Update your account security credential</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
          </button>
        </div>
      </div>

      {/* ========================================= */}
      {/* SECTION 2: PREFERENCES */}
      {/* ========================================= */}
      <div className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#797167] px-1">
          Preferences
        </h2>
        <div className="rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] overflow-hidden divide-y divide-[#E6DFD5]">
          {/* Notifications Toggle */}
          <div className="px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-4 h-4 text-[#797167]" />
              <div>
                <div className="text-sm font-medium text-[#1E1B18]">Notifications</div>
                <div className="text-xs text-[#797167]">Receive alerts when design transformations complete</div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notificationsEnabled}
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
              className={`w-12 h-6 rounded-full transition-colors relative focus:outline-none ${
                notificationsEnabled ? 'bg-[#1E1B18]' : 'bg-[#D8CCBE]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                  notificationsEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Appearance Selection */}
          <div className="px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sun className="w-4 h-4 text-[#797167]" />
              <div>
                <div className="text-sm font-medium text-[#1E1B18]">Appearance</div>
                <div className="text-xs text-[#797167]">Curated palette and aesthetic mode</div>
              </div>
            </div>
            <div className="flex items-center gap-1 p-1 bg-[#F4EFEB] rounded-xl border border-[#E6DFD5]">
              <button
                type="button"
                onClick={() => setAppearanceTheme('warm')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  appearanceTheme === 'warm'
                    ? 'bg-white text-[#1E1B18] shadow-xs'
                    : 'text-[#797167] hover:text-[#1E1B18]'
                }`}
              >
                Warm
              </button>
              <button
                type="button"
                onClick={() => setAppearanceTheme('light')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  appearanceTheme === 'light'
                    ? 'bg-white text-[#1E1B18] shadow-xs'
                    : 'text-[#797167] hover:text-[#1E1B18]'
                }`}
              >
                Light
              </button>
              <button
                type="button"
                onClick={() => setAppearanceTheme('dark')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  appearanceTheme === 'dark'
                    ? 'bg-white text-[#1E1B18] shadow-xs'
                    : 'text-[#797167] hover:text-[#1E1B18]'
                }`}
              >
                Dark
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================= */}
      {/* SECTION 3: ABOUT */}
      {/* ========================================= */}
      <div className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#797167] px-1">
          About
        </h2>
        <div className="rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] overflow-hidden divide-y divide-[#E6DFD5]">
          <button
            type="button"
            onClick={() => setActiveModal('privacy')}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-[#F4EFEB] transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <Shield className="w-4 h-4 text-[#797167]" />
              <span className="text-sm font-medium text-[#1E1B18]">Privacy Policy</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('terms')}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-[#F4EFEB] transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <FileText className="w-4 h-4 text-[#797167]" />
              <span className="text-sm font-medium text-[#1E1B18]">Terms of Service</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#B5A99B]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('about')}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-[#F4EFEB] transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <Info className="w-4 h-4 text-[#797167]" />
              <span className="text-sm font-medium text-[#1E1B18]">About AirSpace AI</span>
            </div>
            <span className="text-xs text-[#797167]">v1.0.0</span>
          </button>
        </div>
      </div>

      {/* ========================================= */}
      {/* MODALS */}
      {/* ========================================= */}

      {/* Edit Profile Modal */}
      {activeModal === 'profile' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1B18]/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#FAF8F5] border border-[#E6DFD5] rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-xl font-bold text-[#1E1B18]">
                Edit Profile
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-[#797167] hover:text-[#1E1B18]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#1E1B18] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F4EFEB] border border-[#E2D9CE] text-sm text-[#1E1B18]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1E1B18] mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F4EFEB] border border-[#E2D9CE] text-sm text-[#1E1B18]"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-[#797167]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#1E1B18] text-white text-xs font-semibold hover:bg-[#332F2A]"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {activeModal === 'password' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1B18]/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#FAF8F5] border border-[#E6DFD5] rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-xl font-bold text-[#1E1B18]">
                Change Password
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-[#797167] hover:text-[#1E1B18]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {passwordError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{passwordError}</span>
              </div>
            )}

            {passwordSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>Password successfully updated!</span>
              </div>
            )}

            <form onSubmit={handleUpdatePassword} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#1E1B18] mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F4EFEB] border border-[#E2D9CE] text-sm text-[#1E1B18]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1E1B18] mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F4EFEB] border border-[#E2D9CE] text-sm text-[#1E1B18]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1E1B18] mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F4EFEB] border border-[#E2D9CE] text-sm text-[#1E1B18]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-[#797167]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingPassword}
                  className="px-5 py-2 rounded-xl bg-[#1E1B18] text-white text-xs font-semibold hover:bg-[#332F2A] disabled:opacity-50"
                >
                  {isUpdatingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Privacy Policy Modal */}
      {activeModal === 'privacy' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1B18]/50 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-[#FAF8F5] border border-[#E6DFD5] rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-2xl font-bold text-[#1E1B18]">
                Privacy Policy
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-[#797167] hover:text-[#1E1B18]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-xs text-[#797167] space-y-3 leading-relaxed">
              <p>
                At AirSpace AI, your personal room photographs and interior design preferences are treated with the highest standard of confidentiality.
              </p>
              <p>
                <strong>Image Processing:</strong> Uploaded images are analyzed solely for spatial boundary detection, architectural layout generation, and material curation.
              </p>
              <p>
                <strong>Data Retention:</strong> You retain full ownership of all generated visual designs and uploaded imagery. You can remove your designs at any time from your session dashboard.
              </p>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-5 py-2.5 rounded-xl bg-[#1E1B18] text-white text-xs font-medium hover:bg-[#332F2A]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Terms of Service Modal */}
      {activeModal === 'terms' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1B18]/50 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-[#FAF8F5] border border-[#E6DFD5] rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-2xl font-bold text-[#1E1B18]">
                Terms of Service
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-[#797167] hover:text-[#1E1B18]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-xs text-[#797167] space-y-3 leading-relaxed">
              <p>
                Welcome to AirSpace AI. By using our room design platform, you agree to these terms:
              </p>
              <p>
                <strong>License:</strong> You are granted a personal, non-exclusive license to use AirSpace AI for conceptual room transformation and visual design ideation.
              </p>
              <p>
                <strong>Architectural Feasibility:</strong> Visualizations generated by AirSpace AI are conceptual suggestions. Structural, electrical, and plumbing changes should be validated by certified architects or contractors.
              </p>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-5 py-2.5 rounded-xl bg-[#1E1B18] text-white text-xs font-medium hover:bg-[#332F2A]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* About AirSpace AI Modal */}
      {activeModal === 'about' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1B18]/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#FAF8F5] border border-[#E6DFD5] rounded-3xl p-6 sm:p-8 shadow-2xl text-center">
            <div className="inline-flex items-baseline gap-1.5 mb-2">
              <span className="font-serif text-3xl font-bold tracking-tight text-[#1E1B18]">
                AirSpace
              </span>
              <span className="text-xs font-sans font-semibold tracking-widest text-[#B28B67] uppercase">
                AI
              </span>
            </div>
            <p className="text-xs text-[#797167] mb-6">
              Version 1.0.0 · Production Architecture MVP
            </p>
            <p className="text-xs text-[#413B34] leading-relaxed mb-6">
              AirSpace AI elevates interior design through advanced spatial understanding, warm minimalist aesthetics, and conversational multi-turn architectural refinement.
            </p>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="w-full py-2.5 rounded-xl bg-[#1E1B18] text-white text-xs font-medium hover:bg-[#332F2A]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
