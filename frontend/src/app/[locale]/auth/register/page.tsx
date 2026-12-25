'use client';

import { useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '../../../../i18n/navigation';
import { authApi } from '../../../../lib/auth';

export default function RegisterPage() {
  const t = useTranslations('auth.register');
  const locale = useLocale() as 'en' | 'es';

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successEmail, setSuccessEmail] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await authApi.register({
        firstName,
        lastName,
        email,
        password,
        language: locale,
      });
      setSuccessEmail(email);
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'EMAIL_ALREADY_REGISTERED') setError(t('errors.emailExists'));
      else if (code === 'VALIDATION_ERROR') setError(t('errors.weakPassword'));
      else setError(t('errors.unknown'));
    } finally {
      setSubmitting(false);
    }
  };

  if (successEmail) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md space-y-4 text-center">
          <h1 className="text-2xl font-bold">{t('successTitle')}</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {t('successBody', { email: successEmail })}
          </p>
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
          <span className="mb-1 block">{t('firstNameLabel')}</span>
          <input
            type="text"
            autoComplete="given-name"
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block">{t('lastNameLabel')}</span>
          <input
            type="text"
            autoComplete="family-name"
            required
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
          />
        </label>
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
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
          />
          <span className="mt-1 block text-xs text-neutral-500">
            {t('passwordHint')}
          </span>
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded bg-neutral-900 py-2 text-sm text-white disabled:opacity-50"
        >
          {submitting ? t('submitting') : t('submit')}
        </button>
        <p className="text-sm text-neutral-500">
          {t('haveAccount')}{' '}
          <Link href="/auth/login" className="underline">
            {t('loginLink')}
          </Link>
        </p>
      </form>
    </main>
  );
}
