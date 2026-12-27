import type { Habit, HabitRecord, HabitSubtask } from '@prisma/client';
import {
  computeHabitProgress,
  type HabitProgressResult,
  type HabitRecordStatus,
} from './habit-progress';

export interface HabitWithRelations extends Habit {
  subtasks: HabitSubtask[];
  records: HabitRecord[];
}

export interface HabitResponse {
  id: string;
  name: string;
  description: string | null;
  targetQuantity: number | null;
  unit: string | null;
  targetDurationDays: number | null;
  startDate: string;
  scheduledWeekdays: number[];
  mandatory: boolean;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  progress: number;
  status: 'ACTIVE' | 'COMPLETED';
  scheduledDaysInWindow: number;
  completedScheduledDays: number;
  partiallyCompletedScheduledDays: number;
  missedScheduledDays: number;
  windowStart: string;
  windowEnd: string;
  windowTargetEnd: string | null;
  windowElapsed: boolean;
  subtasks: { id: string; name: string; position: number }[];
  records: { date: string; status: HabitRecordStatus }[];
}

export function toHabitResponse(
  habit: HabitWithRelations,
  today: Date = new Date(),
): HabitResponse {
  const records: { date: Date; status: HabitRecordStatus }[] = habit.records.map((r) => ({
    date: r.date,
    status: r.status as HabitRecordStatus,
  }));

  const result: HabitProgressResult = computeHabitProgress({
    startDate: habit.startDate,
    targetDurationDays: habit.targetDurationDays,
    scheduledWeekdays: habit.scheduledWeekdays,
    records,
    today,
  });

  return {
    id: habit.id,
    name: habit.name,
    description: habit.description,
    targetQuantity: habit.targetQuantity,
    unit: habit.unit,
    targetDurationDays: habit.targetDurationDays,
    startDate: habit.startDate.toISOString().slice(0, 10),
    scheduledWeekdays: habit.scheduledWeekdays,
    mandatory: habit.mandatory,
    archivedAt: habit.archivedAt ? habit.archivedAt.toISOString() : null,
    createdAt: habit.createdAt.toISOString(),
    updatedAt: habit.updatedAt.toISOString(),
    progress: result.progress,
    status: result.status,
    scheduledDaysInWindow: result.scheduledDaysInWindow,
    completedScheduledDays: result.completedScheduledDays,
    partiallyCompletedScheduledDays: result.partiallyCompletedScheduledDays,
    missedScheduledDays: result.missedScheduledDays,
    windowStart: result.windowStart,
    windowEnd: result.windowEnd,
    windowTargetEnd: result.windowTargetEnd,
    windowElapsed: result.windowElapsed,
    subtasks: habit.subtasks
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((s) => ({ id: s.id, name: s.name, position: s.position })),
    records: habit.records
      .slice()
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .map((r) => ({
        date: r.date.toISOString().slice(0, 10),
        status: r.status as HabitRecordStatus,
      })),
  };
}
