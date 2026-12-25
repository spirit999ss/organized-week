import { useTranslations } from 'next-intl';
import { unstable_setRequestLocale } from 'next-intl/server';
import { LocaleSwitcher } from '../../components/LocaleSwitcher';
import { Link } from '../../i18n/navigation';
import { routing } from '../../i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default function HomePage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);
  const t = useTranslations('app');
  const tHome = useTranslations('auth.home');

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <div className="absolute right-4 top-4">
        <LocaleSwitcher />
      </div>
      <h1 className="text-4xl font-bold">{t('name')}</h1>
      <p className="text-lg text-neutral-600 dark:text-neutral-400">
        {t('tagline')}
      </p>
      <div className="flex gap-3 pt-4">
        <Link
          href="/auth/login"
          className="rounded border border-neutral-300 px-4 py-2 text-sm"
        >
          {tHome('loginCta')}
        </Link>
        <Link
          href="/auth/register"
          className="rounded bg-neutral-900 px-4 py-2 text-sm text-white"
        >
          {tHome('registerCta')}
        </Link>
      </div>
    </main>
  );
}
