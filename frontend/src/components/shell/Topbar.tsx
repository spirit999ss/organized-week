'use client';

import { Menu } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '../../i18n/navigation';
import { resolvePageTitleKey } from '../../lib/nav';
import { NotificationsBell } from '../NotificationsBell';
import { UserAvatar } from './UserAvatar';

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const tNav = useTranslations('nav');
  const pathname = usePathname();
  const titleKey = resolvePageTitleKey(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-neutral-200 bg-white px-4 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenu}
          className="rounded-md p-1 text-neutral-700 hover:bg-neutral-100 md:hidden dark:text-neutral-300 dark:hover:bg-neutral-800"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="text-sm font-medium">{tNav(titleKey)}</span>
      </div>
      <div className="flex items-center gap-3">
        <NotificationsBell />
        <Link href="/account" aria-label="Account">
          <UserAvatar size="sm" />
        </Link>
      </div>
    </header>
  );
}
