'use client';

import { useTranslations } from 'next-intl';

export default function HomePage() {
  const t = useTranslations('app');
  const tCommon = useTranslations('common');

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-4xl font-bold">{t('name')}</h1>
      <p className="text-lg text-neutral-600 dark:text-neutral-400">{t('tagline')}</p>
      <p className="text-sm text-neutral-500">{tCommon('loading')}</p>
    </main>
  );
}
