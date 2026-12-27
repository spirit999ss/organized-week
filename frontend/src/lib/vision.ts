import { apiFetch, apiFetchFull } from './api';

export type VisionStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

export interface VisualGoal {
  id: string;
  title: string;
  description: string | null;
  targetDate: string | null;
  imageId: string | null;
  imageUrl: string | null;
  linkedGoalId: string;
  progress: number;
  status: VisionStatus;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VisionStats {
  total: number;
  completed: number;
  in_progress: number;
  not_started: number;
  overall_percentage: number;
}

export interface VisionListResponse {
  data: VisualGoal[];
  next_cursor: string | null;
  has_more: boolean;
  total: number;
}

export interface CreateVisionInput {
  title: string;
  description?: string;
  targetDate?: string;
  linkedGoalId: string;
  file: File;
}

export interface UpdateVisionInput {
  title?: string;
  description?: string;
  targetDate?: string;
  linkedGoalId?: string;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3000/api/v1';

export function visionAssetUrl(p: string | null): string | null {
  if (!p) return null;
  const match = API_BASE_URL.match(/^https?:\/\/[^/]+/);
  const origin = match ? match[0] : '';
  return origin + p;
}

function qs(cursor?: string): string {
  if (!cursor) return '';
  return '?cursor=' + encodeURIComponent(cursor);
}

async function parse(response: Response): Promise<unknown> {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const e = (body as { error?: unknown }).error;
    throw e ?? { code: 'UNKNOWN', message: 'Request failed' };
  }
  return (body as { data?: unknown }).data ?? body;
}

export const visionApi = {
  list: (cursor?: string) =>
    apiFetchFull<VisionListResponse>('/vision' + qs(cursor)),

  listCompleted: (cursor?: string) =>
    apiFetchFull<VisionListResponse>('/vision/completed' + qs(cursor)),

  statistics: () => apiFetch<VisionStats>('/vision/statistics'),

  getById: (id: string) => apiFetch<VisualGoal>('/vision/' + id),

  update: (id: string, input: UpdateVisionInput) =>
    apiFetch<VisualGoal>('/vision/' + id, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),

  remove: (id: string) =>
    apiFetch<void>('/vision/' + id, { method: 'DELETE' }),

  create: async (input: CreateVisionInput): Promise<VisualGoal> => {
    const fd = new FormData();
    fd.append('file', input.file);
    fd.append('title', input.title);
    fd.append('linkedGoalId', input.linkedGoalId);
    if (input.description) fd.append('description', input.description);
    if (input.targetDate) fd.append('targetDate', input.targetDate);
    const res = await fetch(API_BASE_URL + '/vision', {
      method: 'POST',
      credentials: 'include',
      body: fd,
    });
    return (await parse(res)) as VisualGoal;
  },

  replaceImage: async (id: string, file: File): Promise<VisualGoal> => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(API_BASE_URL + '/vision/' + id + '/image', {
      method: 'PUT',
      credentials: 'include',
      body: fd,
    });
    return (await parse(res)) as VisualGoal;
  },
};
