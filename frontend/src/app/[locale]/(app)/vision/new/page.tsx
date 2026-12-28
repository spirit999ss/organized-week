'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '../../../../../i18n/navigation';
import { useAuth } from '../../../../../components/AuthProvider';
import { goalsApi, type Goal } from '../../../../../lib/goals';
import { visionApi } from '../../../../../lib/vision';

export default function NewVisionGoalPage() {
  const t = useTranslations('vision');
  const tf = useTranslations('vision.form');
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [linkedGoalId, setLinkedGoalId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loadingGoals, setLoadingGoals] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setLoadingGoals(true);
    goalsApi
      .list({ limit: 100 })
      .then((r) => { if (!cancelled) setGoals(r.data); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoadingGoals(false); });
    return () => { cancelled = true; };
  }, [user]);

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files?.[0] ?? null);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !linkedGoalId || !file) {
      setError(tf('errors.required'));
      return;
    }
    setSubmitting(true);
    try {
      const vg = await visionApi.create({
        title: title.trim(),
        description: description.trim() || undefined,
        targetDate: targetDate || undefined,
        linkedGoalId,
        file,
      });
      router.push('/vision/' + vg.id);
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'INVALID_LINKED_GOAL' || code === 'VALIDATION_ERROR' || code === 'FILE_REQUIRED') {
        setError(tf('errors.required'));
      } else {
        setError(tf('errors.unknown'));
      }
      setSubmitting(false);
    }
  };

  if (authLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p className="text-sm text-neutral-500">{t('loading')}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl space-y-6 p-6">
      <div>
        <Link href="/vision" className="text-sm underline">{t('back')}</Link>
      </div>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <h1 className="text-2xl font-bold">{tf('title')}</h1>

        <label className="block text-sm">
          <span className="mb-1 block">{tf('titleLabel')}</span>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
          />
        </label>

        <label className="block text-sm">
          <span className="mb-1 block">{tf('descriptionLabel')}</span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
          />
        </label>

        <label className="block text-sm">
          <span className="mb-1 block">{tf('targetDateLabel')}</span>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
          />
        </label>

        <label className="block text-sm">
          <span className="mb-1 block">{tf('linkedGoalLabel')}</span>
          {loadingGoals ? (
            <p className="text-xs text-neutral-500">{t('loading')}</p>
          ) : goals.length === 0 ? (
            <div className="space-y-1 text-xs text-neutral-500">
              <p>{tf('noGoals')}</p>
              <Link href="/goals/new" className="inline-block underline">
                {tf('createGoalFirst')}
              </Link>
            </div>
          ) : (
            <select
              required
              value={linkedGoalId}
              onChange={(e) => setLinkedGoalId(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            >
              <option value="">{tf('linkedGoalPlaceholder')}</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.progress}%)
                </option>
              ))}
            </select>
          )}
        </label>

        <label className="block text-sm">
          <span className="mb-1 block">{tf('imageLabel')}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
            onChange={onFile}
            className="text-sm"
          />
          <span className="mt-1 block text-xs text-neutral-500">{tf('imageHint')}</span>
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting || goals.length === 0}
            className="rounded bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-50"
          >
            {submitting ? tf('submitting') : tf('submit')}
          </button>
          <Link href="/vision" className="rounded border px-4 py-2 text-sm">{tf('cancel')}</Link>
        </div>
      </form>
    </main>
  );
}
