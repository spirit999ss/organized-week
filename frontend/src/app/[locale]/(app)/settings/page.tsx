'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, useRouter } from '../../../../i18n/navigation';
import { useAuth } from '../../../../components/AuthProvider';
import {
  apiAssetUrl,
  settingsApi,
  type SettingsData,
} from '../../../../lib/settings';
import { usePreferences, type FontSize } from '../../../../components/usePreferences';

const PREDEFINED_AVATARS = [
  'avatar-01',
  'avatar-02',
  'avatar-03',
  'avatar-04',
  'avatar-05',
  'avatar-06',
  'avatar-07',
  'avatar-08',
  'avatar-09',
  'avatar-10',
] as const;

const RESETTABLE_MODULES = [
  'notifications',
  'goals',
  'vision',
  'habits',
  'tasks',
] as const;

export default function SettingsPage() {
  const t = useTranslations('settings');
  const locale = useLocale() as 'en' | 'es';
  const router = useRouter();
  const { user, loading, setUser } = useAuth();
  const { fontSize, highContrast, setFontSize, setHighContrast } = usePreferences();

  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [loadingSettings, setLoadingSettings] = useState(true);

  const [avatarBusy, setAvatarBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [themeBusy, setThemeBusy] = useState(false);
  const [languageBusy, setLanguageBusy] = useState(false);
  const [notifBusy, setNotifBusy] = useState(false);

  const [resetModules, setResetModules] = useState<string[]>([]);
  const [resetWord, setResetWord] = useState('');
  const [resetBusy, setResetBusy] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/auth/login');
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setLoadingSettings(true);
    settingsApi
      .get()
      .then((data) => {
        if (cancelled) return;
        setSettings(data);
        const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (detected && data.timezone !== detected) {
          settingsApi
            .updatePreferences({ timezone: detected })
            .then((updated) => {
              if (!cancelled) setSettings(updated);
            })
            .catch(() => {
              // silent
            });
        }
      })
      .catch(() => {
        if (!cancelled) setSettings(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingSettings(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const onAvatar = async (avatarKey: string) => {
    setAvatarBusy(true);
    try {
      const updated = await settingsApi.setAvatar(avatarKey);
      setSettings(updated);
    } finally {
      setAvatarBusy(false);
    }
  };

  const onUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const updated = await settingsApi.uploadProfilePicture(file);
      setSettings(updated);
    } catch (err) {
      const code = (err as { code?: string }).code;
      setUploadError(code ?? t('profile.uploadError'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const onDeletePicture = async () => {
    setAvatarBusy(true);
    try {
      const updated = await settingsApi.deleteProfilePicture();
      setSettings(updated);
    } finally {
      setAvatarBusy(false);
    }
  };

  const onTheme = async (theme: 'light' | 'dark') => {
    if (!settings) return;
    setThemeBusy(true);
    try {
      const updated = await settingsApi.updatePreferences({ theme });
      setSettings(updated);
      if (user) setUser({ ...user, themePreference: theme });
    } finally {
      setThemeBusy(false);
    }
  };

  const onLanguage = async (lang: 'en' | 'es') => {
    if (!settings || lang === locale) return;
    setLanguageBusy(true);
    try {
      const updated = await settingsApi.updatePreferences({ language: lang });
      setSettings(updated);
      if (user) setUser({ ...user, languagePreference: lang });
      router.replace('/settings', { locale: lang });
    } finally {
      setLanguageBusy(false);
    }
  };

  const onNotifToggle = async (
    field: 'notificationsOptional' | 'pushNotificationsEnabled',
  ) => {
    if (!settings) return;
    setNotifBusy(true);
    try {
      const updated = await settingsApi.updatePreferences({
        [field]: !settings[field],
      });
      setSettings(updated);
    } finally {
      setNotifBusy(false);
    }
  };

  const onReset = async (e: FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetSuccess(false);
    if (resetModules.length === 0) {
      setResetError(t('dataReset.noModules'));
      return;
    }
    if (resetWord !== 'RESET') {
      setResetError(t('dataReset.wrongConfirmation'));
      return;
    }
    setResetBusy(true);
    try {
      await settingsApi.reset({
        modules: resetModules,
        confirmation: 'RESET',
      });
      setResetSuccess(true);
      setResetModules([]);
      setResetWord('');
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'INVALID_CONFIRMATION') {
        setResetError(t('dataReset.wrongConfirmation'));
      } else {
        setResetError(t('dataReset.error'));
      }
    } finally {
      setResetBusy(false);
    }
  };

  const toggleModule = (m: string) => {
    setResetModules((prev) =>
      prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m],
    );
  };

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p className="text-sm text-neutral-500">{t('loading')}</p>
      </main>
    );
  }

  if (loadingSettings || !settings) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p className="text-sm text-neutral-500">{t('loading')}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl space-y-8 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <div className="flex gap-3 text-sm">
</div>
      </div>

      <section className="space-y-3 rounded border p-4">
        <h2 className="text-lg font-semibold">{t('profile.title')}</h2>
        <div className="text-sm">
          <div>
            {settings.firstName} {settings.lastName}
          </div>
          <div className="text-neutral-500">{settings.email}</div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">{t('profile.avatarsTitle')}</p>
          <div className="grid grid-cols-5 gap-2">
            {PREDEFINED_AVATARS.map((key) => (
              <button
                key={key}
                type="button"
                disabled={avatarBusy}
                onClick={() => onAvatar(key)}
                className={`rounded border px-2 py-3 text-xs ${
                  settings.profilePictureAvatarKey === key
                    ? 'border-neutral-900 bg-neutral-100 dark:bg-neutral-800'
                    : ''
                }`}
              >
                {key.replace('avatar-', '')}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">{t('profile.pictureTitle')}</p>
          {settings.profilePictureUrl && (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={apiAssetUrl(settings.profilePictureUrl)}
                alt=""
                className="h-16 w-16 rounded object-cover"
              />
              <button
                type="button"
                disabled={avatarBusy}
                onClick={onDeletePicture}
                className="rounded border px-3 py-1 text-sm"
              >
                {t('profile.deletePicture')}
              </button>
            </div>
          )}
          <label className="block text-sm">
            <span className="mb-1 block">{t('profile.uploadLabel')}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={onUpload}
              className="text-sm"
            />
            <span className="mt-1 block text-xs text-neutral-500">
              {t('profile.uploadHint')}
            </span>
          </label>
          {uploading && (
            <p className="text-xs text-neutral-500">
              {t('profile.uploading')}
            </p>
          )}
          {uploadError && <p className="text-sm text-red-600">{uploadError}</p>}
        </div>
      </section>

      <section className="space-y-3 rounded border p-4">
        <h2 className="text-lg font-semibold">{t('language.title')}</h2>
        <div className="flex gap-2">
          {(['en', 'es'] as const).map((l) => (
            <button
              key={l}
              type="button"
              disabled={languageBusy}
              onClick={() => onLanguage(l)}
              className={`rounded border px-4 py-2 text-sm ${
                locale === l ? 'bg-neutral-900 text-white' : ''
              }`}
            >
              {l === 'en' ? 'English' : 'Español'}
            </button>
          ))}
        </div>
        <p className="text-xs text-neutral-500">
          {t('language.timezoneNote', { tz: settings.timezone ?? '—' })}
        </p>
      </section>

      <section className="space-y-3 rounded border p-4">
        <h2 className="text-lg font-semibold">{t('notifications.title')}</h2>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings.notificationsOptional}
            disabled={notifBusy}
            onChange={() => onNotifToggle('notificationsOptional')}
          />
          {t('notifications.optional')}
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings.pushNotificationsEnabled}
            disabled={notifBusy}
            onChange={() => onNotifToggle('pushNotificationsEnabled')}
          />
          {t('notifications.push')}
        </label>
        <p className="text-xs text-neutral-500">
          {t('notifications.securityNote')}
        </p>
      </section>

      <section className="space-y-3 rounded border p-4">
        <h2 className="text-lg font-semibold">{t('appearance.title')}</h2>
        <div className="flex gap-2">
          {(['light', 'dark'] as const).map((th) => (
            <button
              key={th}
              type="button"
              disabled={themeBusy}
              onClick={() => onTheme(th)}
              className={`rounded border px-4 py-2 text-sm ${
                settings.themePreference === th
                  ? 'bg-neutral-900 text-white'
                  : ''
              }`}
            >
              {th === 'light' ? t('appearance.light') : t('appearance.dark')}
            </button>
          ))}
        </div>
              <div className="space-y-2 pt-2">
          <p className="text-sm font-medium">{t('appearance.fontSizeTitle')}</p>
          <div className="flex gap-2">
            {(['sm', 'md', 'lg'] as FontSize[]).map((fs) => (
              <button
                key={fs}
                type="button"
                onClick={() => setFontSize(fs)}
                className={
                  'rounded border px-4 py-2 text-sm ' +
                  (fontSize === fs ? 'bg-neutral-900 text-white' : '')
                }
              >
                {fs === 'sm' ? t('appearance.fontSmall') : fs === 'md' ? t('appearance.fontMedium') : t('appearance.fontLarge')}
              </button>
            ))}
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm pt-2">
          <input
            type="checkbox"
            checked={highContrast}
            onChange={(e) => setHighContrast(e.target.checked)}
          />
          {t('appearance.highContrast')}
        </label>
      </section>

            <section className="space-y-3 rounded border p-4">
        <h2 className="text-lg font-semibold">{t('account.title')}</h2>
        <div className="space-y-1 text-sm">
          <div>
            <span className="text-neutral-500">{t('account.emailLabel')}:</span>{' '}
            {settings.email}
          </div>
          <p className="text-xs text-neutral-500">
            {t('account.emailImmutable')}
          </p>
        </div>
</section>

<section className="space-y-3 rounded border border-red-300 p-4">
        <h2 className="text-lg font-semibold text-red-700">
          {t('dataReset.title')}
        </h2>
        <p className="text-sm text-neutral-600">{t('dataReset.warning')}</p>
        <form onSubmit={onReset} className="space-y-3" noValidate>
          <div className="space-y-1">
            {RESETTABLE_MODULES.map((m) => (
              <label key={m} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={resetModules.includes(m)}
                  onChange={() => toggleModule(m)}
                />
                {m === 'notifications' && t('dataReset.modules.notifications')}
                {m === 'goals' && t('dataReset.modules.goals')}
                {m === 'vision' && t('dataReset.modules.vision')}
                {m === 'habits' && t('dataReset.modules.habits')}
                {m === 'tasks' && t('dataReset.modules.tasks')}
              </label>
            ))}
          </div>
          <label className="block text-sm">
            <span className="mb-1 block">{t('dataReset.confirmLabel')}</span>
            <input
              type="text"
              value={resetWord}
              onChange={(e) => setResetWord(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
            <span className="mt-1 block text-xs text-neutral-500">
              {t('dataReset.confirmHint')}
            </span>
          </label>
          {resetError && <p className="text-sm text-red-600">{resetError}</p>}
          {resetSuccess && (
            <p className="text-sm text-green-700">{t('dataReset.success')}</p>
          )}
          <button
            type="submit"
            disabled={resetBusy}
            className="rounded bg-red-600 px-4 py-2 text-sm text-white disabled:opacity-50"
          >
            {resetBusy ? t('dataReset.submitting') : t('dataReset.submit')}
          </button>
        </form>
      </section>
    </main>
  );
}
