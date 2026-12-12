import React, { useState, useEffect } from 'react';
import {
  Bell,
  ArrowLeft,
  CheckCheck,
  Trash2,
  Sparkles,
  Info,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { notificationService } from '../services/notificationService';
import { AppNotification } from '../types';

export const NotificationsPage: React.FC = () => {
  const { setCurrentPage, refreshNotifications } = useApp();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    setNotifications(notificationService.getNotifications());
  }, []);

  const handleMarkAsRead = (id: string) => {
    notificationService.markAsRead(id);
    setNotifications(notificationService.getNotifications());
    refreshNotifications();
  };

  const handleMarkAllRead = () => {
    notificationService.markAllAsRead();
    setNotifications(notificationService.getNotifications());
    refreshNotifications();
  };

  const handleClearAll = () => {
    notificationService.clearAll();
    setNotifications([]);
    refreshNotifications();
  };

  const handleAddSample = () => {
    notificationService.addNotification({
      title: 'Design Generation Complete',
      message: 'Your Living Room architectural spatial concept has finished rendering.',
      type: 'design',
    });
    setNotifications(notificationService.getNotifications());
    refreshNotifications();
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-24 md:pb-16 space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6DFD5] pb-4">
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
            Notifications
          </h1>
          <p className="text-xs sm:text-sm text-[#797167]">
            Stay updated on design transformations, exports, and studio announcements.
          </p>
        </div>

        {notifications.length > 0 && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#797167] hover:text-[#1E1B18] px-2.5 py-1.5 rounded-lg border border-[#D5C9BC] transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:text-rose-800 px-2.5 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        )}
      </div>

      {/* Notifications List */}
      {notifications.length === 0 ? (
        /* Empty State */
        <div className="text-center py-20 px-4 rounded-3xl border border-dashed border-[#D8CCBE] bg-[#F4EFEB]/40 space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#EFE9E2] border border-[#E6DFD5] mx-auto flex items-center justify-center text-[#797167]">
            <Bell className="w-6 h-6 text-[#B28B67]" />
          </div>
          <h3 className="font-serif text-xl font-bold text-[#1E1B18]">
            No new notifications
          </h3>
          <p className="text-xs text-[#797167] max-w-xs mx-auto leading-relaxed">
            When you initiate room transformations or save design variations, notifications will appear here.
          </p>

          <button
            type="button"
            onClick={handleAddSample}
            className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#D5C9BC] text-xs font-semibold text-[#1E1B18] hover:bg-[#FAF8F5] transition-colors shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#B28B67]" />
            <span>Simulate Design Alert</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <NotificationItem
              key={item.id}
              item={item}
              onRead={() => handleMarkAsRead(item.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface NotificationItemProps {
  item: AppNotification;
  onRead: () => void;
}

/**
 * Reusable notification item component for future backend integration.
 */
export const NotificationItem: React.FC<NotificationItemProps> = ({ item, onRead }) => {
  return (
    <div
      onClick={onRead}
      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
        item.read
          ? 'bg-[#FAF8F5] border-[#E6DFD5] opacity-75'
          : 'bg-[#F4EFEB] border-[#D8CCBE] shadow-xs'
      }`}
    >
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
          item.read
            ? 'bg-white border-[#E2D9CE] text-[#797167]'
            : 'bg-white border-[#B28B67] text-[#B28B67]'
        }`}
      >
        {item.type === 'design' ? (
          <Sparkles className="w-4 h-4" />
        ) : item.type === 'account' ? (
          <Info className="w-4 h-4" />
        ) : (
          <Bell className="w-4 h-4" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h4
            className={`text-xs sm:text-sm font-semibold truncate ${
              item.read ? 'text-[#413B34]' : 'text-[#1E1B18]'
            }`}
          >
            {item.title}
          </h4>
          <span className="text-[10px] text-[#797167] shrink-0 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {item.timestamp}
          </span>
        </div>

        <p className="text-xs text-[#797167] mt-1 leading-relaxed">
          {item.message}
        </p>
      </div>

      {!item.read && (
        <span className="w-2 h-2 rounded-full bg-[#B28B67] shrink-0 mt-2" />
      )}
    </div>
  );
};
