'use client';

import type { LucideIcon } from 'lucide-react';
import { Link, usePathname } from '../../i18n/navigation';

export function NavLink({
  href,
  icon: Icon,
  children,
  badge,
  onClick,
}: {
  href: string;
  icon: LucideIcon;
  children: React.ReactNode;
  badge?: number;
  onClick?: () => void;
}) {
  const pathname = usePathname();
  const active =
    href === '/'
      ? pathname === '/'
      : pathname === href || pathname.startsWith(href + '/');
  return (
    <Link
      href={href}
      onClick={onClick}
      className={
        'flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm transition-colors ' +
        (active
          ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
          : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800')
      }
    >
      <span className="flex items-center gap-2">
        <Icon className="h-4 w-4" />
        {children}
      </span>
      {badge !== undefined && badge > 0 && (
        <span
          className={
            'rounded-full px-1.5 py-0.5 text-[10px] font-bold ' +
            (active
              ? 'bg-white text-neutral-900 dark:bg-neutral-900 dark:text-white'
              : 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900')
          }
        >
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </Link>
  );
}
