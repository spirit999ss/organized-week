import { apiFetch, apiFetchFull } from './api';

export type GoalPriority = 'HIGH' | 'MEDIUM' | 'LOW';
export type GoalStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

export interface GoalSubtaskNode {
  id: string;
  name: string;
  completedAt: string | null;
  subtasks: GoalSubtaskNode[];
}

export interface Goal {
  id: string;
  name: string;
  description: string | null;
  startDate: string;
  deadline: string;
  priority: GoalPriority;
  status: GoalStatus;
  progress: number;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  subtasks: GoalSubtaskNode[];
}

export interface GoalStats {
  total: number;
  completed: number;
  in_progress: number;
  not_started: number;
  overall_percentage: number;
}

export interface GoalListResponse {
  data: Goal[];
  next_cursor: string | null;
  has_more: boolean;
  total: number;
}

export interface CreateSubtaskInput {
  name: string;
  subtasks?: CreateSubtaskInput[];
}

export interface CreateGoalInput {
  name: string;
  description?: string;
  startDate: string;
  deadline: string;
  priority: GoalPriority;
  subtasks?: CreateSubtaskInput[];
}

export interface ListGoalsQuery {
  priority?: GoalPriority;
  cursor?: string;
  limit?: number;
}

function qs(q: ListGoalsQuery): string {
  const params = new URLSearchParams();
  if (q.priority) params.set('priority', q.priority);
  if (q.cursor) params.set('cursor', q.cursor);
  if (q.limit) params.set('limit', String(q.limit));
  const s = params.toString();
  return s ? '?' + s : '';
}

export const goalsApi = {
  list: (q: ListGoalsQuery = {}) =>
    apiFetchFull<GoalListResponse>('/goals' + qs(q)),

  listCompleted: (q: ListGoalsQuery = {}) =>
    apiFetchFull<GoalListResponse>('/goals/completed' + qs(q)),

  statistics: () => apiFetch<GoalStats>('/goals/statistics'),

  getById: (id: string) => apiFetch<Goal>('/goals/' + id),

  create: (input: CreateGoalInput) =>
    apiFetch<Goal>('/goals', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  remove: (id: string) =>
    apiFetch<void>('/goals/' + id, { method: 'DELETE' }),

  completeSubtask: (goalId: string, subtaskId: string) =>
    apiFetch<Goal>(
      '/goals/' + goalId + '/subtasks/' + subtaskId + '/complete',
      { method: 'POST' },
    ),

  uncompleteSubtask: (goalId: string, subtaskId: string) =>
    apiFetch<Goal>(
      '/goals/' + goalId + '/subtasks/' + subtaskId + '/uncomplete',
      { method: 'POST' },
    ),
};
