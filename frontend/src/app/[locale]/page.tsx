import { HomeAuthLinks } from '../../components/HomeAuthLinks';
import { LocaleSwitcher } from '../../components/LocaleSwitcher';
import { NotificationsBell } from '../../components/NotificationsBell';
import { routing } from '../../i18n/routing';
import { unstable_setRequestLocale } from 'next-intl/server';
import { useTranslations } from 'next-intl';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default function HomePage({ params: { locale } }: { params: { locale: string } }) {
  unstable_setRequestLocale(locale);
  const t = useTranslations('app');

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <div className="absolute right-4 top-4 flex items-center gap-3">
        <NotificationsBell />
        <LocaleSwitcher />
      </div>
      <h1 className="text-4xl font-bold">{t('name')}</h1>
      <p className="text-lg text-neutral-600 dark:text-neutral-400">{t('tagline')}</p>
      <HomeAuthLinks />
    </main>
  );
}
