import type { Task, TaskSubtask } from '@prisma/client';
export interface TaskWithRelations extends Task {
  subtasks: TaskSubtask[];
}
export interface TaskResponse {
  id: string;
  title: string;
  description: string | null;
  startDate: string;
  dueDate: string;
  scheduledDate: string;
  priority: string;
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  subtasks: { id: string; name: string; position: number; completedAt: string | null }[];
}
export function toTaskResponse(t: TaskWithRelations): TaskResponse {
  return {
    id: t.id,
    title: t.title,
    description: t.description,
    startDate: t.startDate.toISOString().slice(0, 10),
    dueDate: t.dueDate.toISOString().slice(0, 10),
    scheduledDate: t.scheduledDate.toISOString().slice(0, 10),
    priority: t.priority,
    completed: t.completedAt !== null,
    completedAt: t.completedAt ? t.completedAt.toISOString() : null,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
    subtasks: t.subtasks
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((s) => ({
        id: s.id,
        name: s.name,
        position: s.position,
        completedAt: s.completedAt ? s.completedAt.toISOString() : null,
      })),
  };
}
