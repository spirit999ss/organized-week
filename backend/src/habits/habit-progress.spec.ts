import {
  computeHabitProgress,
  computeHabitWindow,
  dateOnlyUTC,
  isWeekdayScheduled,
} from './habit-progress';

const d = (s: string) => new Date(s + 'T00:00:00.000Z');

describe('dateOnlyUTC', () => {
  it('normalizes a Date to UTC midnight', () => {
    const dt = new Date('2026-12-28T15:30:00.000Z');
    expect(dateOnlyUTC(dt).toISOString()).toBe('2026-12-28T00:00:00.000Z');
  });

  it('parses an ISO date string as UTC midnight', () => {
    expect(dateOnlyUTC('2026-12-28').toISOString()).toBe('2026-12-28T00:00:00.000Z');
  });
});

describe('isWeekdayScheduled', () => {
  it('true when weekday is in schedule', () => {
    expect(isWeekdayScheduled(d('2026-12-28'), [1, 2, 3])).toBe(true);
  });

  it('false when weekday is not in schedule', () => {
    expect(isWeekdayScheduled(d('2026-12-27'), [1, 2, 3])).toBe(false);
  });
});

describe('computeHabitWindow', () => {
  it('open-ended window (no target): end = today, elapsed false', () => {
    const w = computeHabitWindow(d('2026-12-28'), null, d('2027-01-05'));
    expect(w.start.toISOString()).toBe('2026-12-28T00:00:00.000Z');
    expect(w.end.toISOString()).toBe('2027-01-05T00:00:00.000Z');
    expect(w.targetEnd).toBeNull();
    expect(w.elapsed).toBe(false);
  });

  it('clamps window at targetEnd when today is past it', () => {
    const w = computeHabitWindow(d('2026-12-28'), 5, d('2027-01-10'));
    expect(w.targetEnd?.toISOString()).toBe('2027-01-01T00:00:00.000Z');
    expect(w.end.toISOString()).toBe('2027-01-01T00:00:00.000Z');
    expect(w.elapsed).toBe(true);
  });

  it('window open when today is before targetEnd', () => {
    const w = computeHabitWindow(d('2026-12-28'), 5, d('2026-12-30'));
    expect(w.end.toISOString()).toBe('2026-12-30T00:00:00.000Z');
    expect(w.elapsed).toBe(false);
  });

  it('elapsed true on the last day of the window (inclusive)', () => {
    const w = computeHabitWindow(d('2026-12-28'), 5, d('2027-01-01'));
    expect(w.elapsed).toBe(true);
  });

  it('window empty when today is before startDate', () => {
    const w = computeHabitWindow(d('2027-01-10'), 5, d('2027-01-01'));
    expect(w.end.getTime()).toBeLessThan(w.start.getTime());
  });
});

describe('computeHabitProgress', () => {
  describe('progress calculation (D-01)', () => {
    it('returns 0 when today is before startDate', () => {
      const r = computeHabitProgress({
        startDate: d('2027-01-10'),
        targetDurationDays: null,
        scheduledWeekdays: [1, 2, 3, 4, 5],
        records: [],
        today: d('2027-01-01'),
      });
      expect(r.progress).toBe(0);
      expect(r.scheduledDaysInWindow).toBe(0);
      expect(r.status).toBe('ACTIVE');
    });

    it('returns 0 when scheduledWeekdays is empty', () => {
      const r = computeHabitProgress({
        startDate: d('2026-12-28'),
        targetDurationDays: null,
        scheduledWeekdays: [],
        records: [],
        today: d('2026-12-30'),
      });
      expect(r.progress).toBe(0);
      expect(r.scheduledDaysInWindow).toBe(0);
    });

    it('counts a single missed scheduled day as 0%', () => {
      const r = computeHabitProgress({
        startDate: d('2026-12-28'),
        targetDurationDays: null,
        scheduledWeekdays: [1],
        records: [],
        today: d('2026-12-28'),
      });
      expect(r.scheduledDaysInWindow).toBe(1);
      expect(r.missedScheduledDays).toBe(1);
      expect(r.progress).toBe(0);
    });

    it('counts a single COMPLETED scheduled day as 100%', () => {
      const r = computeHabitProgress({
        startDate: d('2026-12-28'),
        targetDurationDays: null,
        scheduledWeekdays: [1],
        records: [{ date: d('2026-12-28'), status: 'COMPLETED' }],
        today: d('2026-12-28'),
      });
      expect(r.completedScheduledDays).toBe(1);
      expect(r.progress).toBe(100);
    });

    it('PARTIALLY_COMPLETED counts as 0.5', () => {
      const r = computeHabitProgress({
        startDate: d('2026-12-28'),
        targetDurationDays: null,
        scheduledWeekdays: [1],
        records: [{ date: d('2026-12-28'), status: 'PARTIALLY_COMPLETED' }],
        today: d('2026-12-28'),
      });
      expect(r.partiallyCompletedScheduledDays).toBe(1);
      expect(r.progress).toBe(50);
    });

    it('mixed COMPLETED + PARTIAL yields weighted average', () => {
      const r = computeHabitProgress({
        startDate: d('2026-12-28'),
        targetDurationDays: null,
        scheduledWeekdays: [1, 2, 3, 4, 5],
        records: [
          { date: d('2026-12-28'), status: 'COMPLETED' },
          { date: d('2026-12-29'), status: 'PARTIALLY_COMPLETED' },
          { date: d('2026-12-30'), status: 'COMPLETED' },
        ],
        today: d('2027-01-01'),
      });
      expect(r.scheduledDaysInWindow).toBe(5);
      expect(r.completedScheduledDays).toBe(2);
      expect(r.partiallyCompletedScheduledDays).toBe(1);
      expect(r.missedScheduledDays).toBe(2);
      expect(r.progress).toBe(50);
    });

    it('ignores records on unscheduled days', () => {
      const r = computeHabitProgress({
        startDate: d('2026-12-28'),
        targetDurationDays: null,
        scheduledWeekdays: [1, 3, 5],
        records: [{ date: d('2026-12-29'), status: 'COMPLETED' }],
        today: d('2026-12-30'),
      });
      expect(r.completedScheduledDays).toBe(0);
      expect(r.scheduledDaysInWindow).toBe(2);
      expect(r.progress).toBe(0);
    });

    it('ignores records outside the window', () => {
      const r = computeHabitProgress({
        startDate: d('2026-12-28'),
        targetDurationDays: null,
        scheduledWeekdays: [1],
        records: [{ date: d('2026-12-21'), status: 'COMPLETED' }],
        today: d('2026-12-28'),
      });
      expect(r.completedScheduledDays).toBe(0);
      expect(r.progress).toBe(0);
    });
  });

  describe('completion condition (D-02)', () => {
    it('COMPLETED when target set, window elapsed, all scheduled COMPLETED', () => {
      const r = computeHabitProgress({
        startDate: d('2026-12-28'),
        targetDurationDays: 5,
        scheduledWeekdays: [1, 2, 3, 4, 5],
        records: [
          { date: d('2026-12-28'), status: 'COMPLETED' },
          { date: d('2026-12-29'), status: 'COMPLETED' },
          { date: d('2026-12-30'), status: 'COMPLETED' },
          { date: d('2026-12-31'), status: 'COMPLETED' },
          { date: d('2027-01-01'), status: 'COMPLETED' },
        ],
        today: d('2027-01-01'),
      });
      expect(r.progress).toBe(100);
      expect(r.windowElapsed).toBe(true);
      expect(r.status).toBe('COMPLETED');
    });

    it('ACTIVE when window not yet elapsed even if all so far are COMPLETED', () => {
      const r = computeHabitProgress({
        startDate: d('2026-12-28'),
        targetDurationDays: 5,
        scheduledWeekdays: [1, 2, 3, 4, 5],
        records: [
          { date: d('2026-12-28'), status: 'COMPLETED' },
          { date: d('2026-12-29'), status: 'COMPLETED' },
          { date: d('2026-12-30'), status: 'COMPLETED' },
        ],
        today: d('2026-12-30'),
      });
      expect(r.progress).toBe(100);
      expect(r.windowElapsed).toBe(false);
      expect(r.status).toBe('ACTIVE');
    });

    it('ACTIVE when PARTIAL covers last scheduled day (progress 90%, not COMPLETED)', () => {
      const r = computeHabitProgress({
        startDate: d('2026-12-28'),
        targetDurationDays: 5,
        scheduledWeekdays: [1, 2, 3, 4, 5],
        records: [
          { date: d('2026-12-28'), status: 'COMPLETED' },
          { date: d('2026-12-29'), status: 'COMPLETED' },
          { date: d('2026-12-30'), status: 'COMPLETED' },
          { date: d('2026-12-31'), status: 'COMPLETED' },
          { date: d('2027-01-01'), status: 'PARTIALLY_COMPLETED' },
        ],
        today: d('2027-01-01'),
      });
      expect(r.progress).toBe(90);
      expect(r.status).toBe('ACTIVE');
    });

    it('never COMPLETED when targetDurationDays is null', () => {
      const r = computeHabitProgress({
        startDate: d('2026-12-28'),
        targetDurationDays: null,
        scheduledWeekdays: [1],
        records: [{ date: d('2026-12-28'), status: 'COMPLETED' }],
        today: d('2026-12-28'),
      });
      expect(r.progress).toBe(100);
      expect(r.status).toBe('ACTIVE');
    });

    it('never COMPLETED when scheduledDaysInWindow is 0 even with target set', () => {
      const r = computeHabitProgress({
        startDate: d('2026-12-27'),
        targetDurationDays: 1,
        scheduledWeekdays: [1, 2, 3, 4, 5],
        records: [],
        today: d('2026-12-27'),
      });
      expect(r.scheduledDaysInWindow).toBe(0);
      expect(r.status).toBe('ACTIVE');
    });
  });
});
