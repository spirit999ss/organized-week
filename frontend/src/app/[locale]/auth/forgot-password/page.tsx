'use client';

import { useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '../../../../i18n/navigation';
import { authApi } from '../../../../lib/auth';

export default function ForgotPasswordPage() {
  const t = useTranslations('auth.forgotPassword');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await authApi.forgotPassword(email);
    } catch {
      // silent
    } finally {
      setSubmitting(false);
      setSent(true);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm space-y-4"
        noValidate
      >
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {t('description')}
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
        {sent && <p className="text-sm text-green-700">{t('sent')}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded bg-neutral-900 py-2 text-sm text-white disabled:opacity-50"
        >
          {submitting ? t('submitting') : t('submit')}
        </button>
        <p className="text-sm text-neutral-500">
          <Link href="/auth/login" className="underline">
            {t('backToLogin')}
          </Link>
        </p>
      </form>
    </main>
  );
}
