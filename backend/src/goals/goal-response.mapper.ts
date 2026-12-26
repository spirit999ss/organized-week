export interface GoalRow {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  startDate: Date;
  deadline: Date;
  priority: string;
  status: string;
  progress: number;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SubtaskRow {
  id: string;
  goalId: string;
  parentSubtaskId: string | null;
  name: string;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SubtaskNode {
  id: string;
  name: string;
  completedAt: string | null;
  subtasks: SubtaskNode[];
}

export interface GoalResponse {
  id: string;
  name: string;
  description: string | null;
  startDate: string;
  deadline: string;
  priority: string;
  status: string;
  progress: number;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  subtasks: SubtaskNode[];
}

export type GoalTree = GoalResponse;

function buildTree(flat: SubtaskRow[]): SubtaskNode[] {
  const byParent = new Map<string | null, SubtaskRow[]>();
  for (const s of flat) {
    const key = s.parentSubtaskId;
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key)!.push(s);
  }
  const build = (parentId: string | null): SubtaskNode[] => {
    const children = byParent.get(parentId) ?? [];
    return children.map((s) => ({
      id: s.id,
      name: s.name,
      completedAt: s.completedAt ? s.completedAt.toISOString() : null,
      subtasks: build(s.id),
    }));
  };
  return build(null);
}

export function toGoalResponse(goal: GoalRow, subtasks: SubtaskRow[]): GoalResponse {
  return {
    id: goal.id,
    name: goal.name,
    description: goal.description,
    startDate: goal.startDate.toISOString(),
    deadline: goal.deadline.toISOString(),
    priority: goal.priority,
    status: goal.status,
    progress: goal.progress,
    completedAt: goal.completedAt ? goal.completedAt.toISOString() : null,
    createdAt: goal.createdAt.toISOString(),
    updatedAt: goal.updatedAt.toISOString(),
    subtasks: buildTree(subtasks),
  };
}
