import { AppNotification } from '../types';

const NOTIFICATIONS_KEY = 'airspace_notifications';

export const notificationService = {
  getNotifications(): AppNotification[] {
    try {
      const data = localStorage.getItem(NOTIFICATIONS_KEY);
      // Default to empty array for initial MVP as requested: "Initial empty state: 'No new notifications'"
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  markAsRead(id: string): void {
    const list = this.getNotifications();
    const updated = list.map((n) => (n.id === id ? { ...n, read: true } : n));
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
  },

  markAllAsRead(): void {
    const list = this.getNotifications();
    const updated = list.map((n) => ({ ...n, read: true }));
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
  },

  clearAll(): void {
    localStorage.removeItem(NOTIFICATIONS_KEY);
  },

  addNotification(data: Omit<AppNotification, 'id' | 'timestamp' | 'read'>): AppNotification {
    const list = this.getNotifications();
    const newNotification: AppNotification = {
      ...data,
      id: 'notif_' + Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
    };
    const updated = [newNotification, ...list];
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
    return newNotification;
  },

  getUnreadCount(): number {
    return this.getNotifications().filter((n) => !n.read).length;
  }
};
