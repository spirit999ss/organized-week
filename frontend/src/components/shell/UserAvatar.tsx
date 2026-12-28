'use client';

import { useAuth } from '../AuthProvider';

export function UserAvatar({
  size = 'md',
  className = '',
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const { user } = useAuth();
  if (!user) return null;
  const initials =
    ((user.firstName?.[0] ?? '') + (user.lastName?.[0] ?? '')).toUpperCase() || '?';
  const sizeCls =
    size === 'sm'
      ? 'h-7 w-7 text-[10px]'
      : size === 'lg'
      ? 'h-10 w-10 text-sm'
      : 'h-8 w-8 text-xs';
  return (
    <span
      className={'inline-flex items-center justify-center rounded-full bg-neutral-900 text-white font-semibold dark:bg-white dark:text-neutral-900 ' + sizeCls + ' ' + className}
    >
      {initials}
    </span>
  );
}
