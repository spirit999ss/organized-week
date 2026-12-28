'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '../../../../i18n/navigation';
import { useAuth } from '../../../../components/AuthProvider';
import { tasksApi, type Task } from '../../../../lib/tasks';

function fmtDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return d + '/' + m + '/' + y;
}

function mondayOfWeek(d = new Date()) {
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = x.getUTCDay();
  const diff = (day + 6) % 7;
  x.setUTCDate(x.getUTCDate() - diff);
  return x;
}

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

function addDays(s: string, n: number) {
  const d = new Date(s + 'T00:00:00.000Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const DAY_KEYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;

export default function TasksPage() {
  const t = useTranslations('tasks');
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [view, setView] = useState<'list' | 'weekly'>('list');
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('pending');
  const [pending, setPending] = useState<Task[]>([]);
  const [completed, setCompleted] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [weekStart, setWeekStart] = useState(isoDate(mondayOfWeek()));
  const [weekly, setWeekly] = useState<Record<string, Task[]>>({});

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    let c = false;
    setLoading(true);
    Promise.all([tasksApi.list({ filter: 'PENDING' }), tasksApi.list({ filter: 'COMPLETED' })])
      .then(([p, co]) => {
        if (c) return;
        setPending(p.data);
        setCompleted(co.data);
      })
      .catch(() => {})
      .finally(() => {
        if (!c) setLoading(false);
      });
    return () => {
      c = true;
    };
  }, [user]);

  useEffect(() => {
    if (!user || view !== 'weekly') return;
    let c = false;
    tasksApi
      .weekly(weekStart)
      .then((r) => {
        if (!c) setWeekly(r.data);
      })
      .catch(() => {});
    return () => {
      c = true;
    };
  }, [user, view, weekStart]);

  if (authLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p className="text-sm text-neutral-500">{t('loading')}</p>
      </main>
    );
  }

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link href="/" className="underline">
            {t('home')}
          </Link>
          <Link href="/tasks/new" className="rounded bg-neutral-900 px-3 py-1 text-white">
            {t('newTask')}
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setView('list')}
          className={'rounded border px-3 py-1 text-sm ' + (view === 'list' ? 'bg-neutral-900 text-white' : '')}
        >
          {t('views.list')}
        </button>
        <button
          type="button"
          onClick={() => setView('weekly')}
          className={'rounded border px-3 py-1 text-sm ' + (view === 'weekly' ? 'bg-neutral-900 text-white' : '')}
        >
          {t('views.weekly')}
        </button>
      </div>

      {view === 'list' && (
        <>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilter('pending')}
              className={'rounded border px-3 py-1 text-sm ' + (filter === 'pending' ? 'bg-neutral-900 text-white' : '')}
            >
              {t('filter.pending')}
            </button>
            <button
              type="button"
              onClick={() => setFilter('completed')}
              className={'rounded border px-3 py-1 text-sm ' + (filter === 'completed' ? 'bg-neutral-900 text-white' : '')}
            >
              {t('filter.completed')}
            </button>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={'rounded border px-3 py-1 text-sm ' + (filter === 'all' ? 'bg-neutral-900 text-white' : '')}
            >
              {t('filter.all')}
            </button>
          </div>

          {loading ? (
            <p className="text-sm text-neutral-500">{t('loading')}</p>
          ) : (
            <>
              {(filter === 'pending' || filter === 'all') && (
                <section className="space-y-3">
                  <h2 className="text-lg font-semibold">{t('filter.pending')}</h2>
                  {pending.length === 0 ? (
                    <p className="text-sm text-neutral-500">{t('empty')}</p>
                  ) : (
                    <ul className="space-y-2">
                      {pending.map((x) => (
                        <TaskRow key={x.id} task={x} />
                      ))}
                    </ul>
                  )}
                </section>
              )}
              {(filter === 'completed' || filter === 'all') && completed.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-lg font-semibold">{t('completedSection')}</h2>
                  <ul className="space-y-2">
                    {completed.map((x) => (
                      <TaskRow key={x.id} task={x} />
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </>
      )}

      {view === 'weekly' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setWeekStart(addDays(weekStart, -7))}
              className="rounded border px-3 py-1 text-sm"
            >
              ← {t('prev')}
            </button>
            <span className="text-sm text-neutral-500">
              {t('weekStart', { date: fmtDate(weekStart) })}
            </span>
            <button
              type="button"
              onClick={() => setWeekStart(addDays(weekStart, 7))}
              className="rounded border px-3 py-1 text-sm"
            >
              {t('next')} →
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-7">
            {days.map((d, i) => {
              const tasks = weekly[d] || [];
              return (
                <div key={d} className="space-y-2 rounded border p-2">
                  <div className="text-xs font-medium">
                    {DAY_KEYS[i]} · {fmtDate(d)}
                  </div>
                  {tasks.length === 0 ? (
                    <div className="text-xs text-neutral-400">—</div>
                  ) : (
                    <ul className="space-y-1">
                      {tasks.map((x) => (
                        <li key={x.id}>
                          <Link
                            href={'/tasks/' + x.id}
                            className="block rounded border p-1 text-xs hover:bg-neutral-50"
                          >
                            <div className="font-medium">{x.title}</div>
                            <div className="text-neutral-500">{t('priority.' + x.priority)}</div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}

function TaskRow({ task }: { task: Task }) {
  const t = useTranslations('tasks');
  return (
    <li>
      <Link
        href={'/tasks/' + task.id}
        className="block space-y-1 rounded border p-3 hover:bg-neutral-50 dark:hover:bg-neutral-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border px-2 py-0.5 text-xs">{t('priority.' + task.priority)}</span>
            {task.completed && (
              <span className="rounded bg-green-100 px-2 py-0.5 text-xs text-green-700 dark:bg-green-900/40 dark:text-green-300">
                {t('completedSection')}
              </span>
            )}
          </div>
          <span className="text-xs text-neutral-500">{fmtDate(task.scheduledDate)}</span>
        </div>
        <p className="font-medium">{task.title}</p>
        {task.description && (
          <p className="line-clamp-2 text-sm text-neutral-600 dark:text-neutral-400">
            {task.description}
          </p>
        )}
      </Link>
    </li>
  );
}
