'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '../../../../i18n/navigation';
import { authApi, type SessionItem } from '../../../../lib/auth';
import { useAuth } from '../../../../components/AuthProvider';

export default function AccountPage() {
  const t = useTranslations('account');
  const router = useRouter();
  const { user, loading, setUser } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwSubmitting, setPwSubmitting] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState(false);

  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [busySessionId, setBusySessionId] = useState<string | null>(null);

  const [confirmWord, setConfirmWord] = useState('');
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/auth/login');
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    setSessionsLoading(true);
    authApi
      .listSessions()
      .then((res) => setSessions(res))
      .catch(() => setSessions([]))
      .finally(() => setSessionsLoading(false));
  }, [user]);

  const onLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    }
    setUser(null);
    router.push('/');
  };

  const onChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwSuccess(false);
    setPwSubmitting(true);
    try {
      await authApi.changePassword(currentPassword, newPassword);
      setPwSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setUser(null);
      setTimeout(() => router.replace('/auth/login'), 1500);
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'CURRENT_PASSWORD_INVALID') {
        setPwError(t('changePassword.errors.currentInvalid'));
      } else {
        setPwError(t('changePassword.errors.unknown'));
      }
    } finally {
      setPwSubmitting(false);
    }
  };

  const onDisconnect = async (id: string) => {
    setBusySessionId(id);
    try {
      await authApi.disconnectSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
    } catch {
      // ignore
    } finally {
      setBusySessionId(null);
    }
  };

  const onDeleteAccount = async (e: FormEvent) => {
    e.preventDefault();
    setDeleteError(null);
    setDeleteSubmitting(true);
    try {
      await authApi.deleteAccount(confirmWord);
      setUser(null);
      router.replace('/');
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'RECENT_AUTH_REQUIRED') {
        setDeleteError(t('delete.errors.recentAuth'));
      } else if (
        code === 'VALIDATION_ERROR' ||
        code === 'INVALID_CONFIRMATION'
      ) {
        setDeleteError(t('delete.errors.wrongConfirmation'));
      } else {
        setDeleteError(t('delete.errors.recentAuth'));
      }
    } finally {
      setDeleteSubmitting(false);
    }
  };

  if (loading || !user) {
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
        <div className="flex flex-wrap gap-3">
          <Link href="/" className="text-sm underline">
            {t('home')}
          </Link>
          <Link href="/goals" className="text-sm underline">
            {t('goalsLink')}
          </Link>
          <Link href="/vision" className="text-sm underline">
            {t('visionLink')}
          </Link>
          <Link href="/habits" className="text-sm underline">
            {t('habitsLink')}
          </Link>
          <Link href="/tasks" className="text-sm underline">
            {t('tasksLink')}
          </Link>
          <Link href="/settings" className="text-sm underline">
            {t('settingsLink')}
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="rounded border px-3 py-1 text-sm"
          >
            {t('logout')}
          </button>
        </div>
      </div>

      <section className="space-y-2 rounded border p-4">
        <h2 className="text-lg font-semibold">{t('profile.title')}</h2>
        <div className="space-y-1 text-sm">
          <div>
            <span className="text-neutral-500">
              {t('profile.firstName')}:
            </span>{' '}
            {user.firstName}
          </div>
          <div>
            <span className="text-neutral-500">
              {t('profile.lastName')}:
            </span>{' '}
            {user.lastName}
          </div>
          <div>
            <span className="text-neutral-500">{t('profile.email')}:</span>{' '}
            {user.email}
          </div>
        </div>
        <p className="text-xs text-neutral-500">
          {t('profile.immutableNote')}
        </p>
      </section>

      <section className="space-y-3 rounded border p-4">
        <h2 className="text-lg font-semibold">{t('changePassword.title')}</h2>
        <form onSubmit={onChangePassword} className="space-y-3" noValidate>
          <label className="block text-sm">
            <span className="mb-1 block">
              {t('changePassword.currentPasswordLabel')}
            </span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block">
              {t('changePassword.newPasswordLabel')}
            </span>
            <input
              type="password"
              autoComplete="new-password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
            <span className="mt-1 block text-xs text-neutral-500">
              {t('changePassword.passwordHint')}
            </span>
          </label>
          {pwError && <p className="text-sm text-red-600">{pwError}</p>}
          {pwSuccess && (
            <p className="text-sm text-green-700">
              {t('changePassword.success')}
            </p>
          )}
          <button
            type="submit"
            disabled={pwSubmitting}
            className="rounded bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-50"
          >
            {pwSubmitting
              ? t('changePassword.submitting')
              : t('changePassword.submit')}
          </button>
        </form>
      </section>

      <section className="space-y-3 rounded border p-4">
        <h2 className="text-lg font-semibold">{t('sessions.title')}</h2>
        {sessionsLoading && (
          <p className="text-sm text-neutral-500">{t('loading')}</p>
        )}
        {!sessionsLoading && sessions.length === 0 && (
          <p className="text-sm text-neutral-500">—</p>
        )}
        <ul className="space-y-2">
          {sessions.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between rounded border p-3"
            >
              <div className="text-sm">
                <div className="font-medium">
                  {s.deviceName ?? s.deviceType ?? t('sessions.device')}
                  {s.isCurrent && (
                    <span className="ml-2 rounded bg-neutral-900 px-2 py-0.5 text-xs text-white">
                      {t('sessions.current')}
                    </span>
                  )}
                </div>
                <div className="text-xs text-neutral-500">
                  {s.ipAddress ?? '—'} ·{' '}
                  {new Date(s.lastActivityAt).toLocaleString()}
                </div>
              </div>
              {!s.isCurrent && (
                <button
                  type="button"
                  disabled={busySessionId !== null}
                  onClick={() => onDisconnect(s.id)}
                  className="rounded border px-3 py-1 text-sm disabled:opacity-50"
                >
                  {busySessionId === s.id
                    ? t('sessions.disconnecting')
                    : t('sessions.disconnect')}
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3 rounded border border-red-300 p-4">
        <h2 className="text-lg font-semibold text-red-700">
          {t('delete.title')}
        </h2>
        <p className="text-sm text-neutral-600">{t('delete.warning')}</p>
        <form onSubmit={onDeleteAccount} className="space-y-3" noValidate>
          <label className="block text-sm">
            <span className="mb-1 block">{t('delete.confirmLabel')}</span>
            <input
              type="text"
              required
              value={confirmWord}
              onChange={(e) => setConfirmWord(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
            <span className="mt-1 block text-xs text-neutral-500">
              {t('delete.confirmHint')}
            </span>
          </label>
          {deleteError && (
            <p className="text-sm text-red-600">{deleteError}</p>
          )}
          <button
            type="submit"
            disabled={deleteSubmitting}
            className="rounded bg-red-600 px-4 py-2 text-sm text-white disabled:opacity-50"
          >
            {deleteSubmitting ? t('delete.submitting') : t('delete.submit')}
          </button>
        </form>
      </section>
    </main>
  );
}
