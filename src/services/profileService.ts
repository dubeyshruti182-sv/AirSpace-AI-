import { User } from '../types';

export const profileService = {
  async updateProfile(userId: string, updates: Partial<User>): Promise<User> {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const storageKey = 'airspace_ai_user_session';
    const raw = localStorage.getItem(storageKey);
    let current: User = raw
      ? JSON.parse(raw)
      : {
          id: userId,
          name: updates.name || 'Interior Designer',
          email: updates.email || 'user@example.com',
          memberSince: 'September 2026',
        };

    const updated: User = {
      ...current,
      ...updates,
    };
    localStorage.setItem(storageKey, JSON.stringify(updated));
    return updated;
  },

  async updatePassword(_userId: string, currentPassword: string, newPassword: string): Promise<boolean> {
    if (!currentPassword || currentPassword.length < 6) {
      throw new Error('Current password is required.');
    }
    if (!newPassword || newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters.');
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
    return true;
  },
};
