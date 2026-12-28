'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '../../../../../i18n/navigation';
import { useAuth } from '../../../../../components/AuthProvider';
import { habitsApi } from '../../../../../lib/habits';

const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

function todayLocalISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

export default function NewHabitPage() {
  const t = useTranslations('habits');
  const tf = useTranslations('habits.form');
  const weekdays = t.raw('weekdaysShort') as string[];
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [targetQuantity, setTargetQuantity] = useState('');
  const [unit, setUnit] = useState('');
  const [targetDurationDays, setTargetDurationDays] = useState('');
  const [startDate, setStartDate] = useState(todayLocalISO());
  const [scheduledWeekdays, setScheduledWeekdays] = useState<number[]>([]);
  const [mandatory, setMandatory] = useState(false);
  const [subtaskDrafts, setSubtaskDrafts] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [authLoading, user, router]);

  const toggleDay = (d: number) => {
    setScheduledWeekdays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d],
    );
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !startDate) {
      setError(tf('errors.required'));
      return;
    }
    if (scheduledWeekdays.length === 0) {
      setError(tf('errors.weekdaysRequired'));
      return;
    }
    setSubmitting(true);
    try {
      const subtasks = subtaskDrafts
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
        .map((s) => ({ name: s }));
      const habit = await habitsApi.create({
        name: name.trim(),
        description: description.trim() || undefined,
        targetQuantity: targetQuantity ? Number(targetQuantity) : undefined,
        unit: unit.trim() || undefined,
        targetDurationDays: targetDurationDays
          ? Number(targetDurationDays)
          : undefined,
        startDate,
        scheduledWeekdays,
        mandatory,
        ...(subtasks.length > 0 ? { subtasks } : {}),
      });
      router.push('/habits/' + habit.id);
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'VALIDATION_ERROR') {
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
        <Link href="/habits" className="text-sm underline">{t('back')}</Link>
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
            <span className="mb-1 block">{tf('targetQuantityLabel')}</span>
            <input
              type="number"
              min="0"
              step="any"
              value={targetQuantity}
              onChange={(e) => setTargetQuantity(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block">{tf('unitLabel')}</span>
            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
          </label>
        </div>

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
            <span className="mb-1 block">{tf('targetDurationLabel')}</span>
            <input
              type="number"
              min="1"
              max="365"
              value={targetDurationDays}
              onChange={(e) => setTargetDurationDays(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
          </label>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">{tf('weekdaysLabel')}</p>
          <div className="flex flex-wrap gap-2">
            {WEEKDAY_ORDER.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => toggleDay(d)}
                className={
                  'rounded border px-3 py-1 text-sm ' +
                  (scheduledWeekdays.includes(d)
                    ? 'bg-neutral-900 text-white'
                    : '')
                }
              >
                {weekdays[d]}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={mandatory}
            onChange={(e) => setMandatory(e.target.checked)}
          />
          {tf('mandatoryLabel')}
        </label>

        <div className="space-y-2">
          <p className="text-sm font-medium">{tf('subtasksLabel')}</p>
          <ul className="space-y-2">
            {subtaskDrafts.map((s, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={s}
                  placeholder={tf('subtaskPlaceholder')}
                  onChange={(e) =>
                    setSubtaskDrafts((prev) =>
                      prev.map((x, i) => (i === idx ? e.target.value : x)),
                    )
                  }
                  className="flex-1 rounded border px-2 py-1 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSubtaskDrafts((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="rounded border px-2 py-1 text-xs"
                >
                  {tf('removeSubtask')}
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setSubtaskDrafts((prev) => [...prev, ''])}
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
          <Link href="/habits" className="rounded border px-4 py-2 text-sm">
            {tf('cancel')}
          </Link>
        </div>
      </form>
    </main>
  );
}
