'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '../../../../../i18n/navigation';
import { useAuth } from '../../../../../components/AuthProvider';
import {
  habitsApi,
  type Habit,
  type HabitRecordStatus,
} from '../../../../../lib/habits';

const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const MS_DAY = 86400000;

function fmtDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return d + '/' + m + '/' + y;
}

function utcDate(s: string): Date {
  return new Date(s + 'T00:00:00.000Z');
}

function todayLocalISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

function weekdayUTC(iso: string): number {
  return utcDate(iso).getUTCDay();
}

function daysBetween(start: string, end: string): string[] {
  const out: string[] = [];
  const s = utcDate(start);
  const e = utcDate(end);
  for (let ms = s.getTime(); ms <= e.getTime(); ms += MS_DAY) {
    out.push(new Date(ms).toISOString().slice(0, 10));
  }
  return out;
}

function nextStatus(cur: HabitRecordStatus | null): HabitRecordStatus | null {
  if (cur === null) return 'COMPLETED';
  if (cur === 'COMPLETED') return 'PARTIALLY_COMPLETED';
  return null;
}

export default function HabitDetailPage() {
  const t = useTranslations('habits');
  const td = useTranslations('habits.detail');
  const weekdays = t.raw('weekdaysShort') as string[];
  const router = useRouter();
  const params = useParams();
  const id = typeof params.id === 'string' ? params.id : '';
  const { user, loading: authLoading } = useAuth();

  const [habit, setHabit] = useState<Habit | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyDate, setBusyDate] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [targetDurationDays, setTargetDurationDays] = useState('');
  const [scheduledWeekdays, setScheduledWeekdays] = useState<number[]>([]);
  const [mandatory, setMandatory] = useState(false);
  const [saving, setSaving] = useState(false);

  const [archiving, setArchiving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user || !id) return;
    let cancelled = false;
    setLoading(true);
    habitsApi
      .getById(id)
      .then((h) => {
        if (cancelled) return;
        setHabit(h);
        setName(h.name);
        setDescription(h.description ?? '');
        setStartDate(h.startDate);
        setTargetDurationDays(
          h.targetDurationDays != null ? String(h.targetDurationDays) : '',
        );
        setScheduledWeekdays(h.scheduledWeekdays);
        setMandatory(h.mandatory);
      })
      .catch(() => { if (!cancelled) setError(td('errors.notFound')); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id, user, td]);

  const toggleDay = (d: number) => {
    setScheduledWeekdays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d],
    );
  };

  const onSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!habit) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await habitsApi.update(habit.id, {
        name: name.trim(),
        description: description.trim(),
        startDate,
        targetDurationDays: targetDurationDays
          ? Number(targetDurationDays)
          : undefined,
        scheduledWeekdays,
        mandatory,
      });
      setHabit(updated);
      setEditing(false);
    } catch {
      setError(td('errors.unknown'));
    } finally {
      setSaving(false);
    }
  };

  const cycleDay = async (dayISO: string) => {
    if (!habit || busyDate) return;
    const today = todayLocalISO();
    if (dayISO > today) return;
    const cur = habit.records.find((r) => r.date === dayISO)?.status ?? null;
    const next = nextStatus(cur);
    setBusyDate(dayISO);
    setError(null);
    try {
      const updated = next
        ? await habitsApi.upsertRecord(habit.id, dayISO, next)
        : await habitsApi.deleteRecord(habit.id, dayISO);
      setHabit(updated);
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'FUTURE_DATE_NOT_ALLOWED') setError(td('errors.futureDate'));
      else setError(td('errors.unknown'));
    } finally {
      setBusyDate(null);
    }
  };

  const onArchive = async () => {
    if (!habit) return;
    setArchiving(true);
    try {
      const updated = await habitsApi.archive(habit.id);
      setHabit(updated);
    } catch {
      setError(td('errors.unknown'));
    } finally {
      setArchiving(false);
    }
  };

  const onDelete = async () => {
    if (!habit) return;
    if (!window.confirm(td('deleteConfirm'))) return;
    setDeleting(true);
    try {
      await habitsApi.remove(habit.id);
      router.push('/habits');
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

  if (!habit) {
    return (
      <main className="mx-auto max-w-2xl space-y-4 p-6">
        <p className="text-sm text-red-600">{error ?? td('errors.notFound')}</p>
        <Link href="/habits" className="inline-block text-sm underline">{t('back')}</Link>
      </main>
    );
  }

  const today = todayLocalISO();
  const start = habit.windowStart;
  const end = habit.windowEnd < today ? habit.windowEnd : today;
  const days = daysBetween(start, end);
  const recordByDate = new Map(habit.records.map((r) => [r.date, r.status]));

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/habits" className="text-sm underline">{t('back')}</Link>
        <div className="flex gap-2">
          {!habit.archivedAt && (
            <button
              type="button"
              onClick={onArchive}
              disabled={archiving}
              className="rounded border px-3 py-1 text-sm disabled:opacity-50"
            >
              {archiving ? td('archiving') : td('archive')}
            </button>
          )}
          <button
            type="button"
            onClick={onDelete}
            disabled={deleting}
            className="rounded border border-red-300 px-3 py-1 text-sm text-red-700 disabled:opacity-50"
          >
            {deleting ? td('deleting') : td('delete')}
          </button>
        </div>
      </div>

      {habit.archivedAt && (
        <p className="rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-300">
          {td('archivedBanner')}
        </p>
      )}

      {editing ? (
        <form onSubmit={onSave} className="space-y-3 rounded border p-4" noValidate>
          <label className="block text-sm">
            <span className="mb-1 block">{t('form.nameLabel')}</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block">{t('form.descriptionLabel')}</span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="mb-1 block">{t('form.startDateLabel')}</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded border px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block">{t('form.targetDurationLabel')}</span>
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
            <p className="text-sm font-medium">{t('form.weekdaysLabel')}</p>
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
            {t('form.mandatoryLabel')}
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
            <div>
              <h1 className="text-2xl font-bold">{habit.name}</h1>
              {habit.description && (
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  {habit.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded border px-3 py-1 text-sm"
            >
              {td('edit')}
            </button>
          </div>

          <div className="space-y-2 rounded border p-4">
            <div className="flex justify-between text-sm">
              <span>{td('progress')}</span>
              <span className="font-medium">{habit.progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded bg-neutral-200 dark:bg-neutral-800">
              <div
                className="h-full bg-neutral-900 dark:bg-neutral-100"
                style={{ width: habit.progress + '%' }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 text-sm">
              <div>
                <span className="text-neutral-500">{td('status')}:</span>{' '}
                {t('status.' + habit.status)}
              </div>
              <div>
                <span className="text-neutral-500">{td('startDate')}:</span>{' '}
                {fmtDate(habit.startDate)}
              </div>
              {habit.targetDurationDays != null && (
                <div>
                  <span className="text-neutral-500">{td('targetDuration')}:</span>{' '}
                  {habit.targetDurationDays} {td('days')}
                </div>
              )}
              <div>
                <span className="text-neutral-500">{td('scheduledWeekdays')}:</span>{' '}
                {habit.scheduledWeekdays
                  .slice()
                  .sort((a, b) => a - b)
                  .map((d) => weekdays[d])
                  .join(', ')}
              </div>
            </div>
          </div>

          {habit.subtasks.length > 0 && (
            <div className="rounded border p-4">
              <p className="mb-2 text-sm font-medium">{td('subtasks')}</p>
              <ul className="space-y-1 text-sm">
                {habit.subtasks
                  .slice()
                  .sort((a, b) => a.position - b.position)
                  .map((s) => (
                    <li key={s.id} className="text-neutral-600 dark:text-neutral-400">
                      · {s.name}
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{td('calendar')}</h2>
        {days.length === 0 ? (
          <p className="text-sm text-neutral-500">{td('noWindow')}</p>
        ) : (
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {WEEKDAY_ORDER.map((d) => (
              <div key={d} className="py-1 text-neutral-500">
                {weekdays[d]}
              </div>
            ))}
            {days.map((day) => {
              const isScheduled = habit.scheduledWeekdays.includes(weekdayUTC(day));
              const status = recordByDate.get(day) ?? null;
              const isFuture = day > today;
              const isBusy = busyDate === day;
              const isClickable = isScheduled && !isFuture && !isBusy;

              let bg = 'bg-neutral-100 dark:bg-neutral-800';
              let text = 'text-neutral-400';
              if (!isScheduled) {
                bg = 'bg-neutral-50 dark:bg-neutral-900';
              } else if (status === 'COMPLETED') {
                bg = 'bg-green-500 text-white';
                text = '';
              } else if (status === 'PARTIALLY_COMPLETED') {
                bg = 'bg-yellow-400 text-neutral-900';
                text = '';
              } else if (isFuture) {
                bg = 'bg-neutral-100 dark:bg-neutral-800';
              } else {
                bg = 'bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600';
              }

              return (
                <button
                  key={day}
                  type="button"
                  disabled={!isClickable}
                  onClick={() => cycleDay(day)}
                  title={
                    isScheduled
                      ? t('recordStatus.' + (status ?? 'NONE'))
                      : undefined
                  }
                  className={
                    'aspect-square rounded text-xs ' +
                    bg +
                    ' ' +
                    text +
                    ' ' +
                    (isClickable ? 'cursor-pointer' : 'cursor-default')
                  }
                >
                  {day.slice(8, 10)}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </main>
  );
}
