'use client';

import { useEffect, useState } from 'react';
import { Link } from '../i18n/navigation';
import { useAuth } from './AuthProvider';
import { notificationsApi } from '../lib/notifications';

export function NotificationsBell() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const fetchCount = () =>
      notificationsApi
        .unreadCount()
        .then((r) => {
          if (active) setCount(r.count);
        })
        .catch(() => {});
    void fetchCount();
    const id = setInterval(fetchCount, 30000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [user]);

  if (!user) return null;

  return (
    <Link href="/notifications" className="relative inline-flex items-center">
      <span className="text-sm">🔔</span>
      {count > 0 && (
        <span className="absolute -right-2 -top-2 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
}
