'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '../../../../../i18n/navigation';
import { useAuth } from '../../../../../components/AuthProvider';
import { tasksApi, type Task } from '../../../../../lib/tasks';

function fmtDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return d + '/' + m + '/' + y;
}

function todayLocalISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

export default function TaskDetailPage() {
  const t = useTranslations('tasks');
  const td = useTranslations('tasks.detail');
  const router = useRouter();
  const params = useParams();
  const id = typeof params.id === 'string' ? params.id : '';
  const { user, loading: authLoading } = useAuth();

  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busySub, setBusySub] = useState<string | null>(null);
  const [busyComplete, setBusyComplete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [reprogramOpen, setReprogramOpen] = useState(false);
  const [reprogramDate, setReprogramDate] = useState('');
  const [reprogramBusy, setReprogramBusy] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user || !id) return;
    let c = false;
    setLoading(true);
    tasksApi
      .getById(id)
      .then((x) => {
        if (!c) {
          setTask(x);
          setReprogramDate(x.scheduledDate);
        }
      })
      .catch(() => {
        if (!c) setError(td('errors.notFound'));
      })
      .finally(() => {
        if (!c) setLoading(false);
      });
    return () => {
      c = true;
    };
  }, [id, user, td]);

  const toggleSub = async (subId: string, completed: boolean) => {
    if (!task || busySub) return;
    setBusySub(subId);
    setError(null);
    try {
      const u = await tasksApi.toggleSubtask(task.id, subId, completed);
      setTask(u);
    } catch {
      setError(td('errors.unknown'));
    } finally {
      setBusySub(null);
    }
  };

  const completeManual = async () => {
    if (!task || busyComplete) return;
    setBusyComplete(true);
    setError(null);
    try {
      const u = await tasksApi.completeManual(task.id);
      setTask(u);
    } catch {
      setError(td('errors.unknown'));
    } finally {
      setBusyComplete(false);
    }
  };

  const uncompleteManual = async () => {
    if (!task || busyComplete) return;
    setBusyComplete(true);
    setError(null);
    try {
      const u = await tasksApi.uncompleteManual(task.id);
      setTask(u);
    } catch {
      setError(td('errors.unknown'));
    } finally {
      setBusyComplete(false);
    }
  };

  const onReprogram = async (e: FormEvent) => {
    e.preventDefault();
    if (!task || reprogramBusy) return;
    setReprogramBusy(true);
    setError(null);
    try {
      const u = await tasksApi.reprogram(task.id, reprogramDate);
      setTask(u);
      setReprogramOpen(false);
    } catch {
      setError(td('errors.unknown'));
    } finally {
      setReprogramBusy(false);
    }
  };

  const onDelete = async () => {
    if (!task) return;
    if (!window.confirm(td('deleteConfirm'))) return;
    setDeleting(true);
    try {
      await tasksApi.remove(task.id);
      router.push('/tasks');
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

  if (!task) {
    return (
      <main className="mx-auto max-w-2xl space-y-4 p-6">
        <p className="text-sm text-red-600">{error ?? td('errors.notFound')}</p>
        <Link href="/tasks" className="inline-block text-sm underline">
          {t('back')}
        </Link>
      </main>
    );
  }

  const hasSubs = task.subtasks.length > 0;
  const isOverdue = !task.completed && task.scheduledDate < todayLocalISO();

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/tasks" className="text-sm underline">
          {t('back')}
        </Link>
        <button
          type="button"
          onClick={onDelete}
          disabled={deleting}
          className="rounded border border-red-300 px-3 py-1 text-sm text-red-700 disabled:opacity-50"
        >
          {deleting ? td('deleting') : td('delete')}
        </button>
      </div>

      <header className="space-y-2">
        <h1 className="text-2xl font-bold">{task.title}</h1>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded border px-2 py-0.5">{t('priority.' + task.priority)}</span>
          {task.completed && (
            <span className="rounded bg-green-100 px-2 py-0.5 text-green-700 dark:bg-green-900/40 dark:text-green-300">
              {t('completedSection')}
            </span>
          )}
          {isOverdue && (
            <span className="rounded bg-red-100 px-2 py-0.5 text-red-700 dark:bg-red-900/40 dark:text-red-300">
              {t('overdue')}
            </span>
          )}
        </div>
        {task.description && (
          <p className="text-sm text-neutral-600 dark:text-neutral-400">{task.description}</p>
        )}
      </header>

      <section className="grid grid-cols-2 gap-2 rounded border p-4 text-sm">
        <div>
          <span className="text-neutral-500">{td('startDate')}:</span> {fmtDate(task.startDate)}
        </div>
        <div>
          <span className="text-neutral-500">{td('dueDate')}:</span> {fmtDate(task.dueDate)}
        </div>
        <div>
          <span className="text-neutral-500">{td('scheduledDate')}:</span>{' '}
          {fmtDate(task.scheduledDate)}
        </div>
        <div>
          <span className="text-neutral-500">{td('priority')}:</span> {t('priority.' + task.priority)}
        </div>
      </section>

      <section className="space-y-3 rounded border p-4">
        <h2 className="text-lg font-semibold">{td('subtasks')}</h2>
        {hasSubs ? (
          <>
            <ul className="space-y-2">
              {task.subtasks
                .slice()
                .sort((a, b) => a.position - b.position)
                .map((s) => (
                  <li key={s.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={s.completedAt !== null}
                      disabled={busySub !== null}
                      onChange={() => toggleSub(s.id, s.completedAt === null)}
                    />
                    <span className={s.completedAt !== null ? 'line-through text-neutral-500' : ''}>
                      {s.name}
                    </span>
                  </li>
                ))}
            </ul>
            <p className="text-xs text-neutral-500">{td('autoCompleteNote')}</p>
          </>
        ) : (
          <>
            <p className="text-sm text-neutral-500">{td('noSubtasks')}</p>
            <div className="flex gap-2 pt-2">
              {task.completed ? (
                <button
                  type="button"
                  onClick={uncompleteManual}
                  disabled={busyComplete}
                  className="rounded border px-3 py-1 text-sm disabled:opacity-50"
                >
                  {busyComplete ? td('uncompleting') : td('uncomplete')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={completeManual}
                  disabled={busyComplete}
                  className="rounded bg-neutral-900 px-3 py-1 text-sm text-white disabled:opacity-50"
                >
                  {busyComplete ? td('completing') : td('complete')}
                </button>
              )}
            </div>
          </>
        )}
      </section>

      {!task.completed && !reprogramOpen && (
        <button
          type="button"
          onClick={() => setReprogramOpen(true)}
          className="rounded border px-3 py-1 text-sm"
        >
          {td('reprogram')}
        </button>
      )}

      {reprogramOpen && (
        <form onSubmit={onReprogram} className="space-y-3 rounded border p-4" noValidate>
          <label className="block text-sm">
            <span className="mb-1 block">{td('reprogramLabel')}</span>
            <input
              type="date"
              required
              value={reprogramDate}
              onChange={(e) => setReprogramDate(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
          </label>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={reprogramBusy}
              className="rounded bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              {reprogramBusy ? td('saving') : td('save')}
            </button>
            <button
              type="button"
              onClick={() => setReprogramOpen(false)}
              className="rounded border px-4 py-2 text-sm"
            >
              {td('cancel')}
            </button>
          </div>
        </form>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </main>
  );
}
