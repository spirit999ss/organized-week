import type { Goal, Image, VisualGoal } from '@prisma/client';

export interface VisualGoalWithRelations extends VisualGoal {
  goal: Goal;
  image: Image | null;
}

export interface VisualGoalResponse {
  id: string;
  title: string;
  description: string | null;
  targetDate: string | null;
  imageId: string | null;
  imageUrl: string | null;
  linkedGoalId: string;
  progress: number;
  status: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export function toVisualGoalResponse(vg: VisualGoalWithRelations): VisualGoalResponse {
  return {
    id: vg.id,
    title: vg.title,
    description: vg.description,
    targetDate: vg.targetDate ? vg.targetDate.toISOString() : null,
    imageId: vg.image?.id ?? null,
    imageUrl: vg.image ? `/api/v1/images/${vg.image.id}` : null,
    linkedGoalId: vg.goalId,
    progress: vg.goal.progress,
    status: vg.goal.status,
    completedAt: vg.goal.completedAt ? vg.goal.completedAt.toISOString() : null,
    createdAt: vg.createdAt.toISOString(),
    updatedAt: vg.updatedAt.toISOString(),
  };
}
