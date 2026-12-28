'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '../../../../../i18n/navigation';
import { useAuth } from '../../../../../components/AuthProvider';
import { tasksApi, type TaskPriority } from '../../../../../lib/tasks';

function todayLocalISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

export default function NewTaskPage() {
  const t = useTranslations('tasks');
  const tf = useTranslations('tasks.form');
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(todayLocalISO());
  const [dueDate, setDueDate] = useState(todayLocalISO());
  const [scheduledDate, setScheduledDate] = useState(todayLocalISO());
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [subDrafts, setSubDrafts] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [authLoading, user, router]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !startDate || !dueDate || !scheduledDate) {
      setError(tf('errors.required'));
      return;
    }
    if (dueDate < startDate) {
      setError(tf('errors.invalidDateRange'));
      return;
    }
    setSubmitting(true);
    try {
      const subtasks = subDrafts
        .map((x) => x.trim())
        .filter((x) => x.length > 0)
        .map((x) => ({ name: x }));
      const t0 = await tasksApi.create({
        title: title.trim(),
        description: description.trim() || undefined,
        startDate,
        dueDate,
        scheduledDate,
        priority,
        ...(subtasks.length > 0 ? { subtasks } : {}),
      });
      router.push('/tasks/' + t0.id);
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'INVALID_DATE_RANGE') setError(tf('errors.invalidDateRange'));
      else if (code === 'VALIDATION_ERROR') setError(tf('errors.required'));
      else setError(tf('errors.unknown'));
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
      <Link href="/tasks" className="text-sm underline">
        {t('back')}
      </Link>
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
        <div className="grid grid-cols-3 gap-3">
          <label className="block text-sm">
            <span className="mb-1 block">{tf('startDateLabel')}</span>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block">{tf('dueDateLabel')}</span>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block">{tf('scheduledDateLabel')}</span>
            <input
              type="date"
              required
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
          </label>
        </div>
        <label className="block text-sm">
          <span className="mb-1 block">{tf('priorityLabel')}</span>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="w-full rounded border px-3 py-2 text-sm"
          >
            <option value="HIGH">{t('priority.HIGH')}</option>
            <option value="MEDIUM">{t('priority.MEDIUM')}</option>
            <option value="LOW">{t('priority.LOW')}</option>
          </select>
        </label>
        <div className="space-y-2">
          <p className="text-sm font-medium">{tf('subtasksLabel')}</p>
          <ul className="space-y-2">
            {subDrafts.map((s, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={s}
                  placeholder={tf('subtaskPlaceholder')}
                  onChange={(e) =>
                    setSubDrafts((prev) => prev.map((x, i) => (i === idx ? e.target.value : x)))
                  }
                  className="flex-1 rounded border px-2 py-1 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setSubDrafts((prev) => prev.filter((_, i) => i !== idx))}
                  className="rounded border px-2 py-1 text-xs"
                >
                  {tf('removeSubtask')}
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setSubDrafts((prev) => [...prev, ''])}
            className="rounded border px-3 py-1 text-sm"
          >
            + {tf('addSubtask')}
          </button>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="rounded bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-50"
          >
            {submitting ? tf('submitting') : tf('submit')}
          </button>
          <Link href="/tasks" className="rounded border px-4 py-2 text-sm">
            {tf('cancel')}
          </Link>
        </div>
      </form>
    </main>
  );
}
