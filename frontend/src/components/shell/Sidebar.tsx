'use client';

import { useTranslations } from 'next-intl';
import { Link } from '../../i18n/navigation';
import { PRIMARY_NAV } from '../../lib/nav';
import { NavLink } from './NavLink';
import { LocaleSwitcher } from '../LocaleSwitcher';
import { LogoutButton } from './LogoutButton';
import { useUnreadCount } from './useUnreadCount';

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const tNav = useTranslations('nav');
  const unread = useUnreadCount();
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center border-b border-neutral-200 px-4 dark:border-neutral-800">
        <Link href="/" onClick={onNavigate} className="text-sm font-semibold">
          Organized Week
        </Link>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {PRIMARY_NAV.map((item) => (
          <NavLink
            key={item.key}
            href={item.href}
            icon={item.icon}
            badge={item.badgeKey === 'unreadNotifications' ? unread : undefined}
            onClick={onNavigate}
          >
            {tNav(item.labelKey)}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-2 border-t border-neutral-200 p-3 dark:border-neutral-800">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-neutral-500">{tNav('language')}</span>
          <LocaleSwitcher />
        </div>
        <LogoutButton />
      </div>
    </div>
  );
}
