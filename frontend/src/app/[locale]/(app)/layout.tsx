'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '../../../i18n/navigation';
import { useAuth } from '../../../components/AuthProvider';
import { AppShell } from '../../../components/shell/AppShell';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const t = useTranslations('common');
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace('/auth/login');
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-neutral-500">
        {t('loading')}
      </div>
    );
  }
  if (!user) return null;

  return <AppShell>{children}</AppShell>;
}
