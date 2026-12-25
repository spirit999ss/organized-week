'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '../../../../i18n/navigation';
import {
  authApi,
  isDeviceLimit,
  type SessionItem,
} from '../../../../lib/auth';
import { useAuth } from '../../../../components/AuthProvider';

export default function LoginPage() {
  const t = useTranslations('auth.login');
  const tDev = useTranslations('auth.deviceLimit');
  const router = useRouter();
  const { user, setUser } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pendingToken, setPendingToken] = useState<string | null>(null);
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [busySessionId, setBusySessionId] = useState<string | null>(null);

  useEffect(() => {
    if (user) router.replace('/');
  }, [user, router]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await authApi.login({ email, password, rememberMe });
      if (isDeviceLimit(res)) {
        setPendingToken(res.loginAttemptToken);
        setSessions(res.activeSessions);
      } else {
        setUser(res);
        router.push('/');
      }
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'EMAIL_NOT_VERIFIED') setError(t('errors.emailNotVerified'));
      else if (code === 'LOGIN_RESTRICTED') setError(t('errors.loginRestricted'));
      else if (code === 'AUTH_INVALID') setError(t('errors.invalidCredentials'));
      else setError(t('errors.unknown'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDisconnect = async (sessionId: string) => {
    if (!pendingToken) return;
    setError(null);
    setBusySessionId(sessionId);
    try {
      const u = await authApi.completeDeviceLimitLogin({
        loginAttemptToken: pendingToken,
        disconnectSessionId: sessionId,
      });
      setUser(u);
      router.push('/');
    } catch {
      setError(t('errors.unknown'));
      setPendingToken(null);
      setSessions([]);
    } finally {
      setBusySessionId(null);
    }
  };

  if (pendingToken) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md space-y-4">
          <h1 className="text-2xl font-bold">{tDev('title')}</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {tDev('description')}
          </p>
          <ul className="space-y-2">
            {sessions.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between rounded border p-3"
              >
                <div className="text-sm">
                  <div className="font-medium">
                    {s.deviceName ?? s.deviceType ?? 'Device'}
                  </div>
                  <div className="text-xs text-neutral-500">
                    {s.ipAddress ?? '—'} ·{' '}
                    {new Date(s.lastActivityAt).toLocaleString()}
                  </div>
                </div>
                <button
                  type="button"
                  className="rounded bg-neutral-900 px-3 py-1 text-sm text-white disabled:opacity-50"
                  disabled={busySessionId !== null}
                  onClick={() => handleDisconnect(s.id)}
                >
                  {busySessionId === s.id
                    ? tDev('completing')
                    : tDev('disconnect')}
                </button>
              </li>
            ))}
          </ul>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="button"
            className="text-sm text-neutral-500 underline"
            onClick={() => {
              setPendingToken(null);
              setSessions([]);
              setError(null);
            }}
          >
            {tDev('cancel')}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-sm space-y-4"
        noValidate
      >
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {t('subtitle')}
        </p>
        <label className="block text-sm">
          <span className="mb-1 block">{t('emailLabel')}</span>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block">{t('passwordLabel')}</span>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
          />
          {t('rememberMe')}
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded bg-neutral-900 py-2 text-sm text-white disabled:opacity-50"
        >
          {submitting ? t('submitting') : t('submit')}
        </button>
        <div className="flex flex-col gap-1 text-sm text-neutral-500">
          <Link href="/auth/forgot-password" className="underline">
            {t('forgotLink')}
          </Link>
          <span>
            {t('noAccount')}{' '}
            <Link href="/auth/register" className="underline">
              {t('registerLink')}
            </Link>
          </span>
        </div>
      </form>
    </main>
  );
}
