import { apiFetch, apiFetchFull } from './api';

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  metadata: unknown;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationListResponse {
  data: NotificationItem[];
  next_cursor: string | null;
  has_more: boolean;
  total: number;
  unread_count: number;
}

export const notificationsApi = {
  list: (q: { cursor?: string; unreadOnly?: boolean } = {}) => {
    const params = new URLSearchParams();
    if (q.cursor) params.set('cursor', q.cursor);
    if (q.unreadOnly) params.set('unreadOnly', 'true');
    const s = params.toString();
    return apiFetchFull<NotificationListResponse>('/notifications' + (s ? '?' + s : ''));
  },
  unreadCount: () => apiFetch<{ count: number }>('/notifications/unread-count'),
  markRead: (id: string) => apiFetch<{ read: true }>('/notifications/' + id + '/read', { method: 'POST' }),
  markAllRead: () => apiFetch<{ count: number }>('/notifications/read-all', { method: 'POST' }),
  remove: (id: string) => apiFetch<void>('/notifications/' + id, { method: 'DELETE' }),
};
