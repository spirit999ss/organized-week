'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '../../../../../i18n/navigation';
import { useAuth } from '../../../../../components/AuthProvider';
import { goalsApi, type Goal } from '../../../../../lib/goals';
import {
  visionApi,
  visionAssetUrl,
  type VisualGoal,
} from '../../../../../lib/vision';

function fmtDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return d + '/' + m + '/' + y;
}

export default function VisionDetailPage() {
  const t = useTranslations('vision');
  const td = useTranslations('vision.detail');
  const router = useRouter();
  const params = useParams();
  const id = typeof params.id === 'string' ? params.id : '';
  const { user, loading: authLoading } = useAuth();

  const [vg, setVg] = useState<VisualGoal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [linkedGoalId, setLinkedGoalId] = useState('');
  const [goals, setGoals] = useState<Goal[]>([]);
  const [saving, setSaving] = useState(false);

  const [replacing, setReplacing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user || !id) return;
    let cancelled = false;
    setLoading(true);
    visionApi
      .getById(id)
      .then((v) => {
        if (cancelled) return;
        setVg(v);
        setTitle(v.title);
        setDescription(v.description ?? '');
        setTargetDate(v.targetDate ? v.targetDate.slice(0, 10) : '');
        setLinkedGoalId(v.linkedGoalId);
      })
      .catch(() => { if (!cancelled) setError(td('errors.notFound')); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id, user, td]);

  useEffect(() => {
    if (!user) return;
    goalsApi
      .list({ limit: 100 })
      .then((r) => setGoals(r.data))
      .catch(() => {});
  }, [user]);

  const onSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!vg) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await visionApi.update(vg.id, {
        title: title.trim(),
        description: description.trim(),
        targetDate: targetDate || undefined,
        linkedGoalId: linkedGoalId || undefined,
      });
      setVg(updated);
      setEditing(false);
    } catch {
      setError(td('errors.unknown'));
    } finally {
      setSaving(false);
    }
  };

  const onReplace = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !vg) return;
    setReplacing(true);
    setError(null);
    try {
      const updated = await visionApi.replaceImage(vg.id, file);
      setVg(updated);
    } catch {
      setError(td('errors.unknown'));
    } finally {
      setReplacing(false);
      e.target.value = '';
    }
  };

  const onDelete = async () => {
    if (!vg) return;
    if (!window.confirm(td('deleteConfirm'))) return;
    setDeleting(true);
    try {
      await visionApi.remove(vg.id);
      router.push('/vision');
    } catch {
      setDeleting(false);
      setError(td('errors.unknown'));
    }
  };

  if (authLoading || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p className="text-sm text-neutral-500">{t('loading')}</p>
      </main>
    );
  }

  if (!vg) {
    return (
      <main className="mx-auto max-w-2xl space-y-4 p-6">
        <p className="text-sm text-red-600">{error ?? td('errors.notFound')}</p>
        <Link href="/vision" className="inline-block text-sm underline">{t('back')}</Link>
      </main>
    );
  }

  const src = visionAssetUrl(vg.imageUrl);

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/vision" className="text-sm underline">{t('back')}</Link>
        <button
          type="button"
          onClick={onDelete}
          disabled={deleting}
          className="rounded border border-red-300 px-3 py-1 text-sm text-red-700 disabled:opacity-50"
        >
          {deleting ? td('deleting') : td('delete')}
        </button>
      </div>

      <div className="overflow-hidden rounded border bg-neutral-100 dark:bg-neutral-800">
        {src ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={src} alt={vg.title} className="max-h-[500px] w-full object-contain" />
        ) : (
          <div className="flex h-64 items-center justify-center text-sm text-neutral-500">
            {td('noImage')}
          </div>
        )}
      </div>

      <div>
        <label className="inline-block cursor-pointer rounded border px-3 py-1 text-sm">
          {replacing ? td('replacing') : td('replaceImage')}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
            disabled={replacing}
            onChange={onReplace}
            className="hidden"
          />
        </label>
      </div>

      {editing ? (
        <form onSubmit={onSave} className="space-y-3 rounded border p-4" noValidate>
          <label className="block text-sm">
            <span className="mb-1 block">{td('titleLabel')}</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block">{td('descriptionLabel')}</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block">{td('targetDateLabel')}</span>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block">{td('linkedGoalLabel')}</span>
            <select
              value={linkedGoalId}
              onChange={(e) => setLinkedGoalId(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            >
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.progress}%)
                </option>
              ))}
            </select>
          </label>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              {saving ? td('saving') : td('save')}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded border px-4 py-2 text-sm"
            >
              {td('cancel')}
            </button>
          </div>
        </form>
      ) : (
        <section className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-2xl font-bold">{vg.title}</h1>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded border px-3 py-1 text-sm"
            >
              {td('edit')}
            </button>
          </div>
          {vg.description && (
            <p className="text-sm text-neutral-600 dark:text-neutral-400">{vg.description}</p>
          )}
          <div className="space-y-2 rounded border p-4">
            <div className="flex justify-between text-sm">
              <span>{td('progress')}</span>
              <span className="font-medium">{vg.progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded bg-neutral-200 dark:bg-neutral-800">
              <div className="h-full bg-neutral-900 dark:bg-neutral-100" style={{ width: vg.progress + '%' }} />
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 text-sm">
              <div>
                <span className="text-neutral-500">{td('status')}:</span>{' '}
                {t('status.' + vg.status)}
              </div>
              {vg.targetDate && (
                <div>
                  <span className="text-neutral-500">{td('targetDate')}:</span>{' '}
                  {fmtDate(vg.targetDate)}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </main>
  );
}
