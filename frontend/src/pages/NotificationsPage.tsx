import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck, Sparkles, ArrowLeftRight, Heart, Coins } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import type { NotificationItem } from '../types';

export const NotificationsPage: React.FC = () => {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getNotifications();
      setItems(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id: number) => {
    await api.markNotificationRead(id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllRead = async () => {
    await api.markAllNotificationsRead();
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read.', 'success');
  };

  const iconForType = (type: NotificationItem['type']) => {
    switch (type) {
      case 'SMART_MATCH':
        return <Sparkles className="w-4 h-4 text-teal" />;
      case 'WISHLIST_ALERT':
        return <Heart className="w-4 h-4 text-rose-500" />;
      case 'CREDIT':
        return <Coins className="w-4 h-4 text-amber-600" />;
      default:
        return <ArrowLeftRight className="w-4 h-4 text-navy" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Notifications</h1>
          <p className="text-sm text-ink-secondary">
            Real-time database alerts for wishlist matches, Smart Match cycles, requests, and credits.
          </p>
        </div>
        {items.some((i) => !i.read) && (
          <button
            onClick={markAllRead}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy text-white text-xs font-semibold hover:bg-navy-secondary"
          >
            <CheckCheck className="w-4 h-4" /> Mark All Read
          </button>
        )}
      </div>

      {loading ? (
        <div className="p-8 bg-white rounded-2xl border border-slate-200">Loading notifications...</div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <Bell className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-navy">No notifications yet</h3>
          <p className="text-xs text-ink-secondary mt-1">
            You&apos;ll see wishlist alerts and exchange updates right here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl p-4 sm:p-5 border transition-all flex items-start justify-between gap-4 ${
                n.read
                  ? 'bg-white border-slate-200/80'
                  : 'bg-teal-light/30 border-teal/30 shadow-sm'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                  {iconForType(n.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-ink">{n.title}</h3>
                    {!n.read && (
                      <span className="px-2 py-0.5 rounded-full bg-accent text-navy text-[10px] font-extrabold">
                        NEW
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-ink-secondary mt-0.5">{n.message}</p>
                  <p className="text-[11px] text-ink-secondary mt-1">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {!n.read && (
                <button
                  onClick={() => markRead(n.id)}
                  className="text-xs font-bold text-teal hover:underline shrink-0"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
