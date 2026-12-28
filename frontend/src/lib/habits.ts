import { apiFetch, apiFetchFull } from './api';

export type HabitRecordStatus = 'COMPLETED' | 'PARTIALLY_COMPLETED';
export type HabitStatus = 'ACTIVE' | 'COMPLETED';

export interface Habit {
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
  status: HabitStatus;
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

export interface HabitStats {
  total: number;
  active: number;
  completed: number;
  archived: number;
  overall_percentage: number;
}

export interface HabitListResponse {
  data: Habit[];
  next_cursor: string | null;
  has_more: boolean;
  total: number;
}

export interface CreateHabitInput {
  name: string;
  description?: string;
  targetQuantity?: number;
  unit?: string;
  targetDurationDays?: number;
  startDate: string;
  scheduledWeekdays: number[];
  mandatory?: boolean;
  subtasks?: { name: string }[];
}

export interface UpdateHabitInput {
  name?: string;
  description?: string;
  targetQuantity?: number;
  unit?: string;
  targetDurationDays?: number;
  startDate?: string;
  scheduledWeekdays?: number[];
  mandatory?: boolean;
}

function qs(params: { cursor?: string; includeArchived?: boolean; limit?: number }): string {
  const p = new URLSearchParams();
  if (params.cursor) p.set('cursor', params.cursor);
  if (params.includeArchived) p.set('includeArchived', 'true');
  if (params.limit) p.set('limit', String(params.limit));
  const s = p.toString();
  return s ? '?' + s : '';
}

export const habitsApi = {
  list: (params: { cursor?: string; includeArchived?: boolean; limit?: number } = {}) =>
    apiFetchFull<HabitListResponse>('/habits' + qs(params)),

  statistics: () => apiFetch<HabitStats>('/habits/statistics'),

  getById: (id: string) => apiFetch<Habit>('/habits/' + id),

  create: (input: CreateHabitInput) =>
    apiFetch<Habit>('/habits', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  update: (id: string, input: UpdateHabitInput) =>
    apiFetch<Habit>('/habits/' + id, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),

  archive: (id: string) =>
    apiFetch<Habit>('/habits/' + id + '/archive', { method: 'POST' }),

  remove: (id: string) =>
    apiFetch<void>('/habits/' + id, { method: 'DELETE' }),

  upsertRecord: (id: string, date: string, status: HabitRecordStatus) =>
    apiFetch<Habit>('/habits/' + id + '/records', {
      method: 'POST',
      body: JSON.stringify({ date, status }),
    }),

  deleteRecord: (id: string, date: string) =>
    apiFetch<Habit>('/habits/' + id + '/records/' + date, { method: 'DELETE' }),
};
