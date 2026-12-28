'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '../../../../../i18n/navigation';
import { useAuth } from '../../../../../components/AuthProvider';
import {
  goalsApi,
  type CreateSubtaskInput,
  type GoalPriority,
} from '../../../../../lib/goals';

interface SubtaskDraft {
  id: string;
  name: string;
  subtasks: SubtaskDraft[];
}

function emptyDraft(): SubtaskDraft {
  return { id: crypto.randomUUID(), name: '', subtasks: [] };
}

function updateAt(
  nodes: SubtaskDraft[],
  id: string,
  updater: (n: SubtaskDraft) => SubtaskDraft,
): SubtaskDraft[] {
  return nodes.map((n) => {
    if (n.id === id) return updater(n);
    if (n.subtasks.length === 0) return n;
    return { ...n, subtasks: updateAt(n.subtasks, id, updater) };
  });
}

function removeAt(nodes: SubtaskDraft[], id: string): SubtaskDraft[] {
  return nodes
    .filter((n) => n.id !== id)
    .map((n) => ({ ...n, subtasks: removeAt(n.subtasks, id) }));
}

function serializeDrafts(drafts: SubtaskDraft[]): CreateSubtaskInput[] {
  const out: CreateSubtaskInput[] = [];
  for (const d of drafts) {
    const name = d.name.trim();
    if (!name) continue;
    const children = serializeDrafts(d.subtasks);
    out.push(children.length > 0 ? { name, subtasks: children } : { name });
  }
  return out;
}

export default function NewGoalPage() {
  const t = useTranslations('goals');
  const tf = useTranslations('goals.form');
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState<GoalPriority>('MEDIUM');
  const [drafts, setDrafts] = useState<SubtaskDraft[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [authLoading, user, router]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !startDate || !deadline) {
      setError(tf('errors.required'));
      return;
    }
    if (deadline < startDate) {
      setError(tf('errors.invalidDateRange'));
      return;
    }

    const subtasks = serializeDrafts(drafts);
    setSubmitting(true);
    try {
      const goal = await goalsApi.create({
        name: name.trim(),
        description: description.trim() || undefined,
        startDate,
        deadline,
        priority,
        ...(subtasks.length > 0 ? { subtasks } : {}),
      });
      router.push('/goals/' + goal.id);
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'INVALID_DATE_RANGE' || code === 'INVALID_DATE') {
        setError(tf('errors.invalidDateRange'));
      } else if (code === 'VALIDATION_ERROR') {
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
      <div className="flex items-center justify-between">
        <Link href="/goals" className="text-sm underline">
          {t('back')}
        </Link>
      </div>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <h1 className="text-2xl font-bold">{tf('title')}</h1>

        <label className="block text-sm">
          <span className="mb-1 block">{tf('nameLabel')}</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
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

        <div className="grid grid-cols-2 gap-3">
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
            <span className="mb-1 block">{tf('deadlineLabel')}</span>
            <input
              type="date"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
          </label>
        </div>

        <label className="block text-sm">
          <span className="mb-1 block">{tf('priorityLabel')}</span>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as GoalPriority)}
            className="w-full rounded border px-3 py-2 text-sm"
          >
            <option value="HIGH">{t('priority.HIGH')}</option>
            <option value="MEDIUM">{t('priority.MEDIUM')}</option>
            <option value="LOW">{t('priority.LOW')}</option>
          </select>
        </label>

        <div className="space-y-2">
          <p className="text-sm font-medium">{tf('subtasksLabel')}</p>
          <SubtaskEditor nodes={drafts} onChange={setDrafts} />
          <button
            type="button"
            onClick={() => setDrafts([...drafts, emptyDraft()])}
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
          <Link
            href="/goals"
            className="rounded border px-4 py-2 text-sm"
          >
            {tf('cancel')}
          </Link>
        </div>
      </form>
    </main>
  );
}

function SubtaskEditor({
  nodes,
  onChange,
}: {
  nodes: SubtaskDraft[];
  onChange: (next: SubtaskDraft[]) => void;
}) {
  const tf = useTranslations('goals.form');
  return (
    <ul className="space-y-2">
      {nodes.map((n) => (
        <li key={n.id} className="space-y-1">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={n.name}
              placeholder={tf('subtaskPlaceholder')}
              onChange={(e) =>
                onChange(
                  updateAt(nodes, n.id, (x) => ({
                    ...x,
                    name: e.target.value,
                  })),
                )
              }
              className="flex-1 rounded border px-2 py-1 text-sm"
            />
            <button
              type="button"
              onClick={() =>
                onChange(
                  updateAt(nodes, n.id, (x) => ({
                    ...x,
                    subtasks: [...x.subtasks, emptyDraft()],
                  })),
                )
              }
              className="rounded border px-2 py-1 text-xs"
            >
              + {tf('addChild')}
            </button>
            <button
              type="button"
              onClick={() => onChange(removeAt(nodes, n.id))}
              className="rounded border px-2 py-1 text-xs"
            >
              {tf('removeSubtask')}
            </button>
          </div>
          {n.subtasks.length > 0 && (
            <div className="ml-4">
              <SubtaskEditor
                nodes={n.subtasks}
                onChange={(next) =>
                  onChange(
                    updateAt(nodes, n.id, (x) => ({
                      ...x,
                      subtasks: next,
                    })),
                  )
                }
              />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
