'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '../../../i18n/navigation';
import { useAuth } from '../../../components/AuthProvider';
import { notificationsApi, type NotificationItem } from '../../../lib/notifications';

const KNOWN_TYPES = new Set([
  'GOAL_COMPLETED',
  'GOAL_DEADLINE_APPROACHING',
  'GOAL_OVERDUE',
  'SECURITY_PASSWORD_CHANGED',
  'SECURITY_PASSWORD_RESET',
  'SECURITY_NEW_DEVICE_LOGIN',
]);

function fmtDT(iso: string) {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return day + '/' + m + '/' + y + ' ' + h + ':' + mi;
}

export default function NotificationsPage() {
  const t = useTranslations('notifications');
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);
    notificationsApi
      .list({ unreadOnly })
      .then((r) => {
        if (!active) return;
        setItems(r.data);
        setCursor(r.next_cursor);
        setHasMore(r.has_more);
        setUnreadCount(r.unread_count);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, unreadOnly]);

  const loadMore = async () => {
    if (!cursor) return;
    const r = await notificationsApi.list({ cursor, unreadOnly });
    setItems((prev) => [...prev, ...r.data]);
    setCursor(r.next_cursor);
    setHasMore(r.has_more);
    setUnreadCount(r.unread_count);
  };

  const markRead = async (id: string) => {
    if (busyId) return;
    setBusyId(id);
    try {
      await notificationsApi.markRead(id);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, readAt: new Date().toISOString() } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } finally {
      setBusyId(null);
    }
  };

  const markAll = async () => {
    if (bulkBusy) return;
    setBulkBusy(true);
    try {
      await notificationsApi.markAllRead();
      setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt ?? new Date().toISOString() })));
      setUnreadCount(0);
    } finally {
      setBulkBusy(false);
    }
  };

  const remove = async (id: string) => {
    if (busyId) return;
    setBusyId(id);
    const wasUnread = items.find((n) => n.id === id)?.readAt === null;
    try {
      await notificationsApi.remove(id);
      setItems((prev) => prev.filter((n) => n.id !== id));
      if (wasUnread) setUnreadCount((c) => Math.max(0, c - 1));
    } finally {
      setBusyId(null);
    }
  };

  if (authLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p className="text-sm text-neutral-500">{t('loading')}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link href="/" className="underline">
            ←
          </Link>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAll}
              disabled={bulkBusy}
              className="rounded border px-3 py-1 text-sm disabled:opacity-50"
            >
              {bulkBusy ? t('markingAllRead') : t('markAllRead')}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setUnreadOnly(false)}
          className={'rounded border px-3 py-1 text-sm ' + (!unreadOnly ? 'bg-neutral-900 text-white' : '')}
        >
          {t('filter.all')}
        </button>
        <button
          type="button"
          onClick={() => setUnreadOnly(true)}
          className={'rounded border px-3 py-1 text-sm ' + (unreadOnly ? 'bg-neutral-900 text-white' : '')}
        >
          {t('filter.unreadOnly')}
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-neutral-500">{t('loading')}</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-neutral-500">{t('empty')}</p>
      ) : (
        <>
          <ul className="space-y-2">
            {items.map((n) => (
              <li
                key={n.id}
                className={'rounded border p-3 ' + (n.readAt === null ? 'bg-neutral-50 dark:bg-neutral-900' : '')}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                      <span className="rounded bg-neutral-200 px-1.5 py-0.5 dark:bg-neutral-700">
                        {KNOWN_TYPES.has(n.type) ? t(('type.' + n.type) as never) : n.type}
                      </span>
                      {n.readAt === null && (
                        <span className="rounded bg-blue-100 px-1.5 py-0.5 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                          {t('unread')}
                        </span>
                      )}
                      <span>{fmtDT(n.createdAt)}</span>
                    </div>
                    <p className="font-medium">{n.title}</p>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">{n.message}</p>
                  </div>
                  <div className="flex gap-2">
                    {n.readAt === null && (
                      <button
                        type="button"
                        disabled={busyId !== null}
                        onClick={() => markRead(n.id)}
                        className="rounded border px-2 py-1 text-xs disabled:opacity-50"
                      >
                        {t('markRead')}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={() => remove(n.id)}
                      className="rounded border border-red-300 px-2 py-1 text-xs text-red-700 disabled:opacity-50"
                    >
                      {t('delete')}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {hasMore && (
            <button type="button" onClick={loadMore} className="rounded border px-3 py-1 text-sm">
              {t('loadMore')}
            </button>
          )}
        </>
      )}
    </main>
  );
}
