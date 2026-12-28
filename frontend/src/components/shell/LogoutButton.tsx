'use client';

import { useTranslations } from 'next-intl';
import { LogOut } from 'lucide-react';
import { useRouter } from '../../i18n/navigation';
import { useAuth } from '../AuthProvider';
import { authApi } from '../../lib/auth';

export function LogoutButton() {
  const t = useTranslations('nav');
  const router = useRouter();
  const { setUser } = useAuth();

  const onClick = async () => {
    try { await authApi.logout(); } catch { /* ignore */ }
    setUser(null);
    router.push('/auth/login');
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
    >
      <LogOut className="h-4 w-4" />
      {t('logout')}
    </button>
  );
}
