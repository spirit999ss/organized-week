'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '../../../../../i18n/navigation';
import { useAuth } from '../../../../../components/AuthProvider';
import {
  goalsApi,
  type Goal,
  type GoalPriority,
  type GoalStatus,
  type GoalSubtaskNode,
} from '../../../../../lib/goals';

function formatDate(iso: string): string {
  const [yyyy, mm, dd] = iso.slice(0, 10).split('-');
  return dd + '/' + mm + '/' + yyyy;
}

export default function GoalDetailPage() {
  const t = useTranslations('goals');
  const router = useRouter();
  const params = useParams();
  const id = typeof params.id === 'string' ? params.id : '';
  const { user, loading: authLoading } = useAuth();

  const [goal, setGoal] = useState<Goal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busySubtaskId, setBusySubtaskId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user || !id) return;
    let cancelled = false;
    setLoading(true);
    goalsApi
      .getById(id)
      .then((g) => {
        if (!cancelled) setGoal(g);
      })
      .catch(() => {
        if (!cancelled) setError(t('detail.errors.notFound'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, user, t]);

  const toggleSubtask = async (s: GoalSubtaskNode) => {
    if (!goal || busySubtaskId) return;
    setBusySubtaskId(s.id);
    setError(null);
    try {
      const updated = s.completedAt
        ? await goalsApi.uncompleteSubtask(goal.id, s.id)
        : await goalsApi.completeSubtask(goal.id, s.id);
      setGoal(updated);
    } catch {
      setError(t('detail.errors.toggleFailed'));
    } finally {
      setBusySubtaskId(null);
    }
  };

  const onDelete = async () => {
    if (!goal) return;
    if (!window.confirm(t('detail.deleteConfirm'))) return;
    setDeleting(true);
    try {
      await goalsApi.remove(goal.id);
      router.push('/goals');
    } catch {
      setDeleting(false);
      setError(t('detail.errors.toggleFailed'));
    }
  };

  if (authLoading || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p className="text-sm text-neutral-500">{t('loading')}</p>
      </main>
    );
  }

  if (!goal) {
    return (
      <main className="mx-auto max-w-2xl space-y-4 p-6">
        <p className="text-sm text-red-600">
          {error ?? t('detail.errors.notFound')}
        </p>
        <Link href="/goals" className="inline-block text-sm underline">
          {t('back')}
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/goals" className="text-sm underline">
          {t('back')}
        </Link>
        <button
          type="button"
          onClick={onDelete}
          disabled={deleting}
          className="rounded border border-red-300 px-3 py-1 text-sm text-red-700 disabled:opacity-50"
        >
          {deleting ? t('detail.deleting') : t('detail.delete')}
        </button>
      </div>

      <header className="space-y-2">
        <h1 className="text-2xl font-bold">{goal.name}</h1>
        <div className="flex flex-wrap gap-2">
          <PriorityBadge priority={goal.priority} />
          <StatusBadge status={goal.status} />
        </div>
        {goal.description && (
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {goal.description}
          </p>
        )}
      </header>

      <section className="space-y-2 rounded border p-4">
        <div className="flex justify-between text-sm">
          <span>{t('detail.progress')}</span>
          <span className="font-medium">{goal.progress}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded bg-neutral-200 dark:bg-neutral-800">
          <div
            className="h-full bg-neutral-900 dark:bg-neutral-100"
            style={{ width: goal.progress + '%' }}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 pt-2 text-sm">
          <div>
            <span className="text-neutral-500">{t('detail.startDate')}:</span>{' '}
            {formatDate(goal.startDate)}
          </div>
          <div>
            <span className="text-neutral-500">{t('detail.deadline')}:</span>{' '}
            {formatDate(goal.deadline)}
          </div>
        </div>
      </section>

      <section className="space-y-3 rounded border p-4">
        <h2 className="text-lg font-semibold">{t('detail.subtasks')}</h2>
        {goal.subtasks.length === 0 ? (
          <p className="text-sm text-neutral-500">{t('detail.noSubtasks')}</p>
        ) : (
          <ul className="space-y-1">
            {goal.subtasks.map((s) => (
              <SubtaskTree
                key={s.id}
                subtask={s}
                busyId={busySubtaskId}
                onToggle={toggleSubtask}
              />
            ))}
          </ul>
        )}
      </section>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </main>
  );
}

function SubtaskTree({
  subtask,
  busyId,
  onToggle,
}: {
  subtask: GoalSubtaskNode;
  busyId: string | null;
  onToggle: (s: GoalSubtaskNode) => void;
}) {
  const isTerminal = subtask.subtasks.length === 0;
  const isCompleted = subtask.completedAt !== null;
  return (
    <li>
      <div className="flex items-center gap-2 text-sm">
        {isTerminal ? (
          <input
            type="checkbox"
            checked={isCompleted}
            disabled={busyId !== null}
            onChange={() => onToggle(subtask)}
          />
        ) : (
          <span className="inline-block w-4 text-center">
            {isCompleted ? '\u2713' : '\u25CB'}
          </span>
        )}
        <span className={isCompleted ? 'text-neutral-500 line-through' : ''}>
          {subtask.name}
        </span>
      </div>
      {subtask.subtasks.length > 0 && (
        <ul className="ml-6 mt-1 space-y-1">
          {subtask.subtasks.map((c) => (
            <SubtaskTree
              key={c.id}
              subtask={c}
              busyId={busyId}
              onToggle={onToggle}
            />
          ))}
        </ul>
      )}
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

function StatusBadge({ status }: { status: GoalStatus }) {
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
