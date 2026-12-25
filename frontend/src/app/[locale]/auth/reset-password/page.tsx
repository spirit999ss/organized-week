'use client';

import { Suspense, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '../../../../i18n/navigation';
import { authApi } from '../../../../lib/auth';

function ResetPasswordInner() {
  const t = useTranslations('auth.resetPassword');
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await authApi.resetPassword(token, newPassword);
      setDone(true);
    } catch {
      setError(t('invalidToken'));
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md space-y-4 text-center">
          <p className="text-sm text-green-700">{t('success')}</p>
          <Link href="/auth/login" className="inline-block text-sm underline">
            {t('goToLogin')}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm space-y-4"
        noValidate
      >
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <label className="block text-sm">
          <span className="mb-1 block">{t('newPasswordLabel')}</span>
          <input
            type="password"
            autoComplete="new-password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
          />
          <span className="mt-1 block text-xs text-neutral-500">
            {t('passwordHint')}
          </span>
        </label>
        {error && (
          <>
            <p className="text-sm text-red-600">{error}</p>
            <Link href="/auth/forgot-password" className="text-sm underline">
              {t('requestNew')}
            </Link>
          </>
        )}
        <button
          type="submit"
          disabled={submitting || !token}
          className="w-full rounded bg-neutral-900 py-2 text-sm text-white disabled:opacity-50"
        >
          {submitting ? t('submitting') : t('submit')}
        </button>
      </form>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="p-6" />}>
      <ResetPasswordInner />
    </Suspense>
  );
}
