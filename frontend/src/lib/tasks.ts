import { apiFetch, apiFetchFull } from './api';

export type TaskPriority = 'HIGH' | 'MEDIUM' | 'LOW';

export interface TaskSubtask {
  id: string;
  name: string;
  position: number;
  completedAt: string | null;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  startDate: string;
  dueDate: string;
  scheduledDate: string;
  priority: TaskPriority;
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  subtasks: TaskSubtask[];
}

export interface TaskListResponse {
  data: Task[];
  next_cursor: string | null;
  has_more: boolean;
  total: number;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  startDate: string;
  dueDate: string;
  scheduledDate: string;
  priority: TaskPriority;
  subtasks?: { name: string }[];
}

export const tasksApi = {
  list: (q: { filter?: 'PENDING' | 'COMPLETED'; cursor?: string; limit?: number } = {}) => {
    const params = new URLSearchParams();
    if (q.filter) params.set('filter', q.filter);
    if (q.cursor) params.set('cursor', q.cursor);
    if (q.limit) params.set('limit', String(q.limit));
    const s = params.toString();
    return apiFetchFull<TaskListResponse>('/tasks' + (s ? '?' + s : ''));
  },
  weekly: (startDate: string) =>
    apiFetchFull<{ data: Record<string, Task[]> }>('/tasks/weekly?startDate=' + startDate),
  getById: (id: string) => apiFetch<Task>('/tasks/' + id),
  create: (input: CreateTaskInput) =>
    apiFetch<Task>('/tasks', { method: 'POST', body: JSON.stringify(input) }),
  toggleSubtask: (taskId: string, subId: string, completed: boolean) =>
    apiFetch<Task>(
      '/tasks/' + taskId + '/subtasks/' + subId + (completed ? '/complete' : '/uncomplete'),
      { method: 'POST' },
    ),
  completeManual: (id: string) =>
    apiFetch<Task>('/tasks/' + id + '/complete', { method: 'POST' }),
  uncompleteManual: (id: string) =>
    apiFetch<Task>('/tasks/' + id + '/uncomplete', { method: 'POST' }),
  reprogram: (id: string, scheduledDate: string) =>
    apiFetch<Task>('/tasks/' + id + '/reprogram', {
      method: 'POST',
      body: JSON.stringify({ scheduledDate }),
    }),
  remove: (id: string) => apiFetch<void>('/tasks/' + id, { method: 'DELETE' }),
};
