'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '../../../i18n/navigation';
import { useAuth } from '../../../components/AuthProvider';
import { goalsApi, type Goal } from '../../../lib/goals';
import { habitsApi, type Habit } from '../../../lib/habits';
import { tasksApi, type Task } from '../../../lib/tasks';
import { useUnreadCount } from '../../../components/shell/useUnreadCount';

function todayLocalISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

function fmtDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return d + '/' + m + '/' + y;
}

export default function HomeDashboardPage() {
  const t = useTranslations('home');
  const { user } = useAuth();
  const unread = useUnreadCount();

  const [goalsOverall, setGoalsOverall] = useState<number | null>(null);
  const [habitsOverall, setHabitsOverall] = useState<number | null>(null);
  const [pendingTasks, setPendingTasks] = useState<Task[]>([]);
  const [upcomingGoals, setUpcomingGoals] = useState<Goal[]>([]);
  const [habitsToday, setHabitsToday] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const today = todayLocalISO();
    const todayWeekday = new Date().getDay();

    Promise.all([
      goalsApi.statistics().catch(() => null),
      habitsApi.statistics().catch(() => null),
      tasksApi.list({ filter: 'PENDING', limit: 100 }).catch(() => null),
      goalsApi.list({ limit: 3 }).catch(() => null),
      habitsApi.list({ limit: 100 }).catch(() => null),
    ])
      .then(([gStats, hStats, tasksRes, goalsRes, habitsRes]) => {
        if (cancelled) return;
        if (gStats) setGoalsOverall(gStats.overall_percentage);
        if (hStats) setHabitsOverall(hStats.overall_percentage);
        if (tasksRes) setPendingTasks(tasksRes.data);
        if (goalsRes) setUpcomingGoals(goalsRes.data);
        if (habitsRes) {
          const scheduled = habitsRes.data.filter(
            (h) =>
              h.scheduledWeekdays.includes(todayWeekday) &&
              !h.records.some((r) => r.date === today),
          );
          setHabitsToday(scheduled);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return <p className="text-sm text-neutral-500">{t('loading')}</p>;
  }

  const today = todayLocalISO();
  const tasksToday = pendingTasks.filter((tk) => tk.scheduledDate === today);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">
          {t('greeting', { name: user?.firstName ?? '' })}
        </h1>
        <p className="text-sm text-neutral-500">{t('subtitle')}</p>
      </header>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label={t('stats.goals')} value={(goalsOverall ?? 0) + '%'} />
        <StatCard label={t('stats.habits')} value={(habitsOverall ?? 0) + '%'} />
        <StatCard label={t('stats.tasks')} value={pendingTasks.length} />
        <StatCard label={t('stats.unread')} value={unread} />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t('sections.upcomingGoals')}</h2>
          <Link href="/goals" className="text-sm underline">
            {t('viewAll')}
          </Link>
        </div>
        {upcomingGoals.length === 0 ? (
          <p className="text-sm text-neutral-500">{t('empty.upcomingGoals')}</p>
        ) : (
          <ul className="space-y-2">
            {upcomingGoals.map((g) => (
              <li key={g.id}>
                <Link
                  href={'/goals/' + g.id}
                  className="flex items-center justify-between rounded border p-3 hover:bg-neutral-50 dark:hover:bg-neutral-900"
                >
                  <span className="text-sm font-medium">{g.name}</span>
                  <span className="text-xs text-neutral-500">
                    {g.progress}% · {fmtDate(g.deadline)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t('sections.todayTasks')}</h2>
          <Link href="/tasks" className="text-sm underline">
            {t('viewAll')}
          </Link>
        </div>
        {tasksToday.length === 0 ? (
          <p className="text-sm text-neutral-500">{t('empty.todayTasks')}</p>
        ) : (
          <ul className="space-y-2">
            {tasksToday.slice(0, 3).map((tk) => (
              <li key={tk.id}>
                <Link
                  href={'/tasks/' + tk.id}
                  className="flex items-center justify-between rounded border p-3 hover:bg-neutral-50 dark:hover:bg-neutral-900"
                >
                  <span className="text-sm font-medium">{tk.title}</span>
                  <span className="text-xs text-neutral-500">{tk.priority}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t('sections.todayHabits')}</h2>
          <Link href="/habits" className="text-sm underline">
            {t('viewAll')}
          </Link>
        </div>
        {habitsToday.length === 0 ? (
          <p className="text-sm text-neutral-500">{t('empty.todayHabits')}</p>
        ) : (
          <ul className="space-y-2">
            {habitsToday.slice(0, 3).map((h) => (
              <li key={h.id}>
                <Link
                  href={'/habits/' + h.id}
                  className="flex items-center justify-between rounded border p-3 hover:bg-neutral-50 dark:hover:bg-neutral-900"
                >
                  <span className="text-sm font-medium">{h.name}</span>
                  <span className="text-xs text-neutral-500">{h.progress}%</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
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
