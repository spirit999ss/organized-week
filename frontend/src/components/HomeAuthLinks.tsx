'use client';

import { useTranslations } from 'next-intl';
import { Link } from '../i18n/navigation';
import { useAuth } from './AuthProvider';

export function HomeAuthLinks() {
  const t = useTranslations('auth.home');
  const { user, loading } = useAuth();
  if (loading) return null;

  return (
    <div className="flex flex-wrap justify-center gap-3 pt-4">
      {user ? (
        <>
          <Link href="/goals" className="rounded border border-neutral-300 px-4 py-2 text-sm">
            {t('goalsCta')}
          </Link>
          <Link href="/vision" className="rounded border border-neutral-300 px-4 py-2 text-sm">
            {t('visionCta')}
          </Link>
          <Link href="/habits" className="rounded border border-neutral-300 px-4 py-2 text-sm">
            {t('habitsCta')}
          </Link>
          <Link href="/tasks" className="rounded border border-neutral-300 px-4 py-2 text-sm">
            {t('tasksCta')}
          </Link>
          <Link href="/settings" className="rounded border border-neutral-300 px-4 py-2 text-sm">
            {t('settingsCta')}
          </Link>
          <Link href="/account" className="rounded bg-neutral-900 px-4 py-2 text-sm text-white">
            {t('accountCta')}
          </Link>
        </>
      ) : (
        <>
          <Link href="/auth/login" className="rounded border border-neutral-300 px-4 py-2 text-sm">
            {t('loginCta')}
          </Link>
          <Link href="/auth/register" className="rounded bg-neutral-900 px-4 py-2 text-sm text-white">
            {t('registerCta')}
          </Link>
        </>
      )}
    </div>
  );
}
