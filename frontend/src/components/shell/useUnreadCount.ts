'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../AuthProvider';
import { notificationsApi } from '../../lib/notifications';

export function useUnreadCount(): number {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!user) {
      setCount(0);
      return;
    }
    let cancelled = false;
    const fetchCount = () => {
      notificationsApi
        .unreadCount()
        .then((r) => { if (!cancelled) setCount(r.count); })
        .catch(() => {});
    };
    void fetchCount();
    const id = setInterval(fetchCount, 30000);
    return () => { cancelled = true; clearInterval(id); };
  }, [user]);

  return count;
}
