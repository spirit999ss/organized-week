'use client';

import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '../i18n/navigation';
import { routing } from '../i18n/routing';
import { useAuth } from './AuthProvider';
import { settingsApi } from '../lib/settings';

type SupportedLocale = (typeof routing.locales)[number];

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { user, setUser } = useAuth();

  const change = async (l: SupportedLocale) => {
    if (l === locale) return;
    if (user && (l === 'en' || l === 'es')) {
      try {
        const updated = await settingsApi.updatePreferences({ language: l });
        setUser({ ...user, languagePreference: updated.languagePreference });
      } catch {
        // ignore: still navigate
      }
    }
    router.replace(pathname, { locale: l });
  };

  return (
    <div className="flex gap-1 text-sm">
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => change(l)}
          className={`rounded px-2 py-1 ${
            l === locale
              ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
              : 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800'
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}