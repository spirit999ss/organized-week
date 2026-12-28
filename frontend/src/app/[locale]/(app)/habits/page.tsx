'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '../../../../i18n/navigation';
import { useAuth } from '../../../../components/AuthProvider';
import { habitsApi, type Habit, type HabitStats } from '../../../../lib/habits';

function fmtDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return d + '/' + m + '/' + y;
}

export default function HabitsPage() {
  const t = useTranslations('habits');
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [habits, setHabits] = useState<Habit[]>([]);
  const [stats, setStats] = useState<HabitStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setLoading(true);
    Promise.all([habitsApi.list(), habitsApi.statistics()])
      .then(([list, s]) => {
        if (cancelled) return;
        setHabits(list.data);
        setCursor(list.next_cursor);
        setHasMore(list.has_more);
        setStats(s);
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [user]);

  const loadMore = async () => {
    if (!cursor) return;
    setLoadingMore(true);
    try {
      const r = await habitsApi.list({ cursor });
      setHabits((prev) => [...prev, ...r.data]);
      setCursor(r.next_cursor);
      setHasMore(r.has_more);
    } finally {
      setLoadingMore(false);
    }
  };

  if (authLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p className="text-sm text-neutral-500">{t('loading')}</p>
      </main>
    );
  }

  const active = habits.filter((h) => !h.archivedAt && h.status === 'ACTIVE');
  const completed = habits.filter((h) => !h.archivedAt && h.status === 'COMPLETED');
  const archived = habits.filter((h) => h.archivedAt !== null);

  return (
    <main className="mx-auto max-w-3xl space-y-8 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link href="/" className="underline">{t('home')}</Link>
          <Link href="/habits/new" className="rounded bg-neutral-900 px-3 py-1 text-white">
            {t('newHabit')}
          </Link>
        </div>
      </div>

      {stats && (
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label={t('stats.total')} value={stats.total} />
          <Stat label={t('stats.active')} value={stats.active} />
          <Stat label={t('stats.completed')} value={stats.completed} />
          <Stat label={t('stats.overall')} value={stats.overall_percentage + '%'} />
        </section>
      )}

      {loading ? (
        <p className="text-sm text-neutral-500">{t('loading')}</p>
      ) : habits.length === 0 ? (
        <p className="text-sm text-neutral-500">{t('empty')}</p>
      ) : (
        <>
          {active.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold">{t('activeSection')}</h2>
              <ul className="space-y-3">
                {active.map((h) => <HabitCard key={h.id} habit={h} />)}
              </ul>
            </section>
          )}
          {completed.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold">{t('completedSection')}</h2>
              <ul className="space-y-3">
                {completed.map((h) => <HabitCard key={h.id} habit={h} />)}
              </ul>
            </section>
          )}
          {archived.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold">{t('archivedSection')}</h2>
              <ul className="space-y-3">
                {archived.map((h) => <HabitCard key={h.id} habit={h} />)}
              </ul>
            </section>
          )}
          {hasMore && (
            <button
              type="button"
              disabled={loadingMore}
              onClick={loadMore}
              className="rounded border px-3 py-1 text-sm disabled:opacity-50"
            >
              {loadingMore ? t('loadingMore') : t('loadMore')}
            </button>
          )}
        </>
      )}
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded border p-3">
      <div className="text-xs text-neutral-500">{label}</div>
      <div className="text-xl font-semibold">{value}</div>
    </div>
  );
}

function HabitCard({ habit }: { habit: Habit }) {
  const t = useTranslations('habits');
  const weekdays = t.raw('weekdaysShort') as string[];
  return (
    <li>
      <Link
        href={'/habits/' + habit.id}
        className="block space-y-2 rounded border p-4 hover:bg-neutral-50 dark:hover:bg-neutral-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={habit.status} />
            {habit.mandatory && (
              <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                {t('mandatory')}
              </span>
            )}
            {habit.archivedAt && (
              <span className="rounded bg-neutral-200 px-2 py-0.5 text-xs text-neutral-700 dark:bg-neutral-700 dark:text-neutral-300">
                {t('archivedSection')}
              </span>
            )}
          </div>
          <span className="text-sm font-medium">{habit.progress}%</span>
        </div>
        <p className="font-medium">{habit.name}</p>
        <div className="flex flex-wrap gap-1 text-xs text-neutral-500">
          {habit.scheduledWeekdays
            .slice()
            .sort((a, b) => a - b)
            .map((d) => (
              <span key={d} className="rounded border px-1.5 py-0.5">
                {weekdays[d]}
              </span>
            ))}
        </div>
        <div className="h-1.5 overflow-hidden rounded bg-neutral-200 dark:bg-neutral-800">
          <div className="h-full bg-neutral-900 dark:bg-neutral-100" style={{ width: habit.progress + '%' }} />
        </div>
        <div className="text-xs text-neutral-500">
          {habit.completedScheduledDays}/{habit.scheduledDaysInWindow} · {fmtDate(habit.windowStart)} → {fmtDate(habit.windowEnd)}
        </div>
      </Link>
    </li>
  );
}

function StatusBadge({ status }: { status: Habit['status'] }) {
  const t = useTranslations('habits.status');
  const color =
    status === 'COMPLETED'
      ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
      : 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300';
  return <span className={'rounded px-2 py-0.5 text-xs ' + color}>{t(status)}</span>;
}
