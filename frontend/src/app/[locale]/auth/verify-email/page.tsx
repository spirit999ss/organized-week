'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '../../../../i18n/navigation';
import { authApi } from '../../../../lib/auth';

function VerifyEmailInner() {
  const t = useTranslations('auth.verifyEmail');
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>(
    'verifying',
  );
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [resendEmail, setResendEmail] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        await authApi.verifyEmail(token);
        if (!cancelled) setStatus('success');
      } catch {
        if (!cancelled) setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const onResend = async () => {
    if (!resendEmail) return;
    setResending(true);
    try {
      await authApi.resendVerification(resendEmail);
      setResent(true);
    } catch {
      setResent(true);
    } finally {
      setResending(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md space-y-4">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        {status === 'verifying' && (
          <p className="text-sm text-neutral-600">{t('verifying')}</p>
        )}
        {status === 'success' && (
          <>
            <p className="text-sm text-green-700">{t('success')}</p>
            <Link href="/auth/login" className="inline-block text-sm underline">
              {t('goToLogin')}
            </Link>
          </>
        )}
        {status === 'error' && (
          <>
            <p className="text-sm text-red-600">{t('error')}</p>
            <div className="space-y-2 pt-2">
              <input
                type="email"
                placeholder="you@example.com"
                value={resendEmail}
                onChange={(e) => setResendEmail(e.target.value)}
                className="w-full rounded border px-3 py-2 text-sm"
              />
              <button
                type="button"
                disabled={resending || !resendEmail}
                onClick={onResend}
                className="w-full rounded bg-neutral-900 py-2 text-sm text-white disabled:opacity-50"
              >
                {resending ? t('resending') : t('resend')}
              </button>
              {resent && (
                <p className="text-xs text-neutral-500">{t('resent')}</p>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="p-6" />}>
      <VerifyEmailInner />
    </Suspense>
  );
}
