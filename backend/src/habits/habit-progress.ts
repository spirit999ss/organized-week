/**
 * Pure functions for HABIT progress (D-01) and completion (D-02).
 * Reference: OW-DOC-02 §10.3, decisions D-01 / D-02 / D-03.
 *
 * Conventions:
 *   - All dates are normalized to UTC midnight ("date only").
 *   - scheduledWeekdays use JS getUTCDay(): 0=Sunday .. 6=Saturday.
 *   - "window fully elapsed" (D-02) = targetDurationDays is set AND
 *     today >= targetEnd (last day of target window, inclusive).
 */

export type HabitStatus = 'ACTIVE' | 'COMPLETED';
export type HabitRecordStatus = 'COMPLETED' | 'PARTIALLY_COMPLETED';

const MS_PER_DAY = 86_400_000;

const WEIGHT: Record<HabitRecordStatus, number> = {
  COMPLETED: 1.0,
  PARTIALLY_COMPLETED: 0.5,
};

export function dateOnlyUTC(d: Date | string): Date {
  const dt = typeof d === 'string' ? new Date(d) : d;
  return new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()));
}

function toDateKey(d: Date): string {
  return dateOnlyUTC(d).toISOString().slice(0, 10);
}

export function isWeekdayScheduled(date: Date, weekdays: number[]): boolean {
  return weekdays.includes(dateOnlyUTC(date).getUTCDay());
}

export interface HabitWindow {
  start: Date;
  end: Date;
  targetEnd: Date | null;
  elapsed: boolean;
}

export function computeHabitWindow(
  startDate: Date,
  targetDurationDays: number | null,
  today: Date,
): HabitWindow {
  const start = dateOnlyUTC(startDate);
  const now = dateOnlyUTC(today);

  const targetEnd =
    targetDurationDays != null && targetDurationDays >= 1
      ? new Date(start.getTime() + (targetDurationDays - 1) * MS_PER_DAY)
      : null;

  let end: Date;
  if (targetEnd === null) {
    end = now;
  } else {
    end = now.getTime() < targetEnd.getTime() ? now : targetEnd;
  }

  const elapsed = targetEnd !== null && now.getTime() >= targetEnd.getTime();

  return { start, end, targetEnd, elapsed };
}

export interface HabitRecordInput {
  date: Date;
  status: HabitRecordStatus;
}

export interface ComputeHabitInput {
  startDate: Date;
  targetDurationDays: number | null;
  scheduledWeekdays: number[];
  records: HabitRecordInput[];
  today: Date;
}

export interface HabitProgressResult {
  progress: number;
  scheduledDaysInWindow: number;
  completedScheduledDays: number;
  partiallyCompletedScheduledDays: number;
  missedScheduledDays: number;
  status: HabitStatus;
  windowStart: string;
  windowEnd: string;
  windowTargetEnd: string | null;
  windowElapsed: boolean;
}

export function computeHabitProgress(input: ComputeHabitInput): HabitProgressResult {
  const window = computeHabitWindow(input.startDate, input.targetDurationDays, input.today);

  const recordByDate = new Map<string, HabitRecordStatus>();
  for (const r of input.records) {
    recordByDate.set(toDateKey(r.date), r.status);
  }

  let scheduledDaysInWindow = 0;
  let completedScheduledDays = 0;
  let partiallyCompletedScheduledDays = 0;
  let missedScheduledDays = 0;
  let weightedSum = 0;

  if (window.end.getTime() >= window.start.getTime()) {
    for (let ms = window.start.getTime(); ms <= window.end.getTime(); ms += MS_PER_DAY) {
      const day = new Date(ms);
      if (!isWeekdayScheduled(day, input.scheduledWeekdays)) continue;

      scheduledDaysInWindow++;
      const status = recordByDate.get(toDateKey(day));
      if (status === 'COMPLETED') {
        completedScheduledDays++;
        weightedSum += WEIGHT.COMPLETED;
      } else if (status === 'PARTIALLY_COMPLETED') {
        partiallyCompletedScheduledDays++;
        weightedSum += WEIGHT.PARTIALLY_COMPLETED;
      } else {
        missedScheduledDays++;
      }
    }
  }

  const progress =
    scheduledDaysInWindow === 0 ? 0 : Math.round((weightedSum / scheduledDaysInWindow) * 100);

  const completed =
    input.targetDurationDays != null &&
    window.elapsed &&
    scheduledDaysInWindow > 0 &&
    completedScheduledDays === scheduledDaysInWindow;

  return {
    progress,
    scheduledDaysInWindow,
    completedScheduledDays,
    partiallyCompletedScheduledDays,
    missedScheduledDays,
    status: completed ? 'COMPLETED' : 'ACTIVE',
    windowStart: toDateKey(window.start),
    windowEnd: toDateKey(window.end),
    windowTargetEnd: window.targetEnd ? toDateKey(window.targetEnd) : null,
    windowElapsed: window.elapsed,
  };
}
