'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '../../../../i18n/navigation';
import { useAuth } from '../../../../components/AuthProvider';
import {
  goalsApi,
  type Goal,
  type GoalPriority,
  type GoalStats,
  type ListGoalsQuery,
} from '../../../../lib/goals';

const PRIORITIES: GoalPriority[] = ['HIGH', 'MEDIUM', 'LOW'];

function formatDate(iso: string): string {
  const [yyyy, mm, dd] = iso.slice(0, 10).split('-');
  return dd + '/' + mm + '/' + yyyy;
}

export default function GoalsListPage() {
  const t = useTranslations('goals');
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [filter, setFilter] = useState<GoalPriority | 'ALL'>('ALL');
  const [active, setActive] = useState<Goal[]>([]);
  const [activeCursor, setActiveCursor] = useState<string | null>(null);
  const [activeHasMore, setActiveHasMore] = useState(false);
  const [completed, setCompleted] = useState<Goal[]>([]);
  const [completedCursor, setCompletedCursor] = useState<string | null>(null);
  const [completedHasMore, setCompletedHasMore] = useState(false);
  const [stats, setStats] = useState<GoalStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMoreActive, setLoadingMoreActive] = useState(false);
  const [loadingMoreCompleted, setLoadingMoreCompleted] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const q: ListGoalsQuery = filter === 'ALL' ? {} : { priority: filter };
        const [a, c, s] = await Promise.all([
          goalsApi.list(q),
          goalsApi.listCompleted(),
          goalsApi.statistics(),
        ]);
        if (cancelled) return;
        setActive(a.data);
        setActiveCursor(a.next_cursor);
        setActiveHasMore(a.has_more);
        setCompleted(c.data);
        setCompletedCursor(c.next_cursor);
        setCompletedHasMore(c.has_more);
        setStats(s);
      } catch {
        // ignore: handled per-call; keep previous data
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => { cancelled = true; };
  }, [filter, user]);

  const loadMoreActive = async () => {
    if (!activeCursor) return;
    setLoadingMoreActive(true);
    try {
      const q: ListGoalsQuery = { cursor: activeCursor };
      if (filter !== 'ALL') q.priority = filter;
      const r = await goalsApi.list(q);
      setActive((prev) => [...prev, ...r.data]);
      setActiveCursor(r.next_cursor);
      setActiveHasMore(r.has_more);
    } finally {
      setLoadingMoreActive(false);
    }
  };

  const loadMoreCompleted = async () => {
    if (!completedCursor) return;
    setLoadingMoreCompleted(true);
    try {
      const r = await goalsApi.listCompleted({ cursor: completedCursor });
      setCompleted((prev) => [...prev, ...r.data]);
      setCompletedCursor(r.next_cursor);
      setCompletedHasMore(r.has_more);
    } finally {
      setLoadingMoreCompleted(false);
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
    <main className="mx-auto max-w-3xl space-y-8 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link href="/" className="underline">{t('home')}</Link>
          <Link
            href="/goals/new"
            className="rounded bg-neutral-900 px-3 py-1 text-white"
          >
            {t('newGoal')}
          </Link>
        </div>
      </div>

      {stats && (
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label={t('stats.total')} value={stats.total} />
          <StatCard label={t('stats.completed')} value={stats.completed} />
          <StatCard label={t('stats.inProgress')} value={stats.in_progress} />
          <StatCard
            label={t('stats.overall')}
            value={stats.overall_percentage + '%'}
          />
        </section>
      )}

      <section className="space-y-2">
        <p className="text-sm font-medium">{t('filter.label')}</p>
        <div className="flex flex-wrap gap-2">
          <FilterButton
            active={filter === 'ALL'}
            onClick={() => setFilter('ALL')}
            label={t('filter.all')}
          />
          {PRIORITIES.map((p) => (
            <FilterButton
              key={p}
              active={filter === p}
              onClick={() => setFilter(p)}
              label={t('priority.' + p)}
            />
          ))}
        </div>
      </section>

      {loading ? (
        <p className="text-sm text-neutral-500">{t('loading')}</p>
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">{t('activeSection')}</h2>
            {active.length === 0 ? (
              <p className="text-sm text-neutral-500">
                {completed.length === 0 ? t('empty') : '—'}
              </p>
            ) : (
              <ul className="space-y-3">
                {active.map((g) => (
                  <GoalCard key={g.id} goal={g} />
                ))}
              </ul>
            )}
            {activeHasMore && (
              <button
                type="button"
                disabled={loadingMoreActive}
                onClick={loadMoreActive}
                className="rounded border px-3 py-1 text-sm disabled:opacity-50"
              >
                {loadingMoreActive ? t('loadingMore') : t('loadMore')}
              </button>
            )}
          </section>

          {completed.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold">{t('completedSection')}</h2>
              <ul className="space-y-3">
                {completed.map((g) => (
                  <GoalCard key={g.id} goal={g} />
                ))}
              </ul>
              {completedHasMore && (
                <button
                  type="button"
                  disabled={loadingMoreCompleted}
                  onClick={loadMoreCompleted}
                  className="rounded border px-3 py-1 text-sm disabled:opacity-50"
                >
                  {loadingMoreCompleted ? t('loadingMore') : t('loadMore')}
                </button>
              )}
            </section>
          )}
        </>
      )}
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded border p-3">
      <div className="text-xs text-neutral-500">{label}</div>
      <div className="text-xl font-semibold">{value}</div>
    </div>
  );
}

function FilterButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        'rounded border px-3 py-1 text-sm ' +
        (active ? 'bg-neutral-900 text-white' : '')
      }
    >
      {label}
    </button>
  );
}

function GoalCard({ goal }: { goal: Goal }) {
  const t = useTranslations('goals');
  return (
    <li>
      <Link
        href={'/goals/' + goal.id}
        className="block space-y-2 rounded border p-4 hover:bg-neutral-50 dark:hover:bg-neutral-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <PriorityBadge priority={goal.priority} />
            <StatusBadge status={goal.status} />
          </div>
          <span className="text-sm font-medium">{goal.progress}%</span>
        </div>
        <div>
          <p className="font-medium">{goal.name}</p>
          {goal.description && (
            <p className="line-clamp-2 text-sm text-neutral-600 dark:text-neutral-400">
              {goal.description}
            </p>
          )}
        </div>
        <div className="h-1.5 overflow-hidden rounded bg-neutral-200 dark:bg-neutral-800">
          <div
            className="h-full bg-neutral-900 dark:bg-neutral-100"
            style={{ width: goal.progress + '%' }}
          />
        </div>
        <div className="text-xs text-neutral-500">
          {t('detail.deadline')}: {formatDate(goal.deadline)}
        </div>
      </Link>
    </li>
  );
}

function PriorityBadge({ priority }: { priority: GoalPriority }) {
  const t = useTranslations('goals.priority');
  const color =
    priority === 'HIGH'
      ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
      : priority === 'MEDIUM'
        ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300'
        : 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300';
  return (
    <span className={'rounded px-2 py-0.5 text-xs ' + color}>
      {t(priority)}
    </span>
  );
}

function StatusBadge({ status }: { status: Goal['status'] }) {
  const t = useTranslations('goals.status');
  const color =
    status === 'COMPLETED'
      ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
      : status === 'IN_PROGRESS'
        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
        : 'bg-neutral-100 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-300';
  return (
    <span className={'rounded px-2 py-0.5 text-xs ' + color}>
      {t(status)}
    </span>
  );
}
