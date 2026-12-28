'use client';

import { Bell } from 'lucide-react';
import { Link } from '../i18n/navigation';
import { useUnreadCount } from './shell/useUnreadCount';

export function NotificationsBell() {
  const count = useUnreadCount();
  return (
    <Link
      href="/notifications"
      aria-label="Notifications"
      className="relative inline-flex items-center text-neutral-700 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
    >
      <Bell className="h-5 w-5" />
      {count > 0 && (
        <span className="absolute -right-2 -top-2 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
}
