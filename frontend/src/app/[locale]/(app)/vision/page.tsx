'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, useRouter } from '../../../../i18n/navigation';
import { useAuth } from '../../../../components/AuthProvider';
import {
  visionApi,
  visionAssetUrl,
  type VisualGoal,
  type VisionStats,
  type VisionStatus,
} from '../../../../lib/vision';

const AUTOPLAY_KEY = 'ow_vision_autoplay';
const AUTOPLAY_MS = 5000;

function fmtDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return d + '/' + m + '/' + y;
}

export default function VisionPage() {
  const t = useTranslations('vision');
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [view, setView] = useState<'carousel' | 'grid'>('carousel');
  const [autoplay, setAutoplay] = useState(false);
  const [active, setActive] = useState<VisualGoal[]>([]);
  const [completed, setCompleted] = useState<VisualGoal[]>([]);
  const [stats, setStats] = useState<VisionStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [idx, setIdx] = useState(0);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem(AUTOPLAY_KEY) === 'true') setAutoplay(true);
  }, []);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setLoading(true);
    Promise.all([visionApi.list(), visionApi.listCompleted(), visionApi.statistics()])
      .then(([a, c, s]) => {
        if (cancelled) return;
        setActive(a.data);
        setCursor(a.next_cursor);
        setHasMore(a.has_more);
        setCompleted(c.data);
        setStats(s);
        setIdx(0);
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [user]);

  useEffect(() => {
    if (!autoplay || view !== 'carousel' || active.length <= 1) return;
    const id = setInterval(() => setIdx((i) => (i + 1) % active.length), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [autoplay, view, active.length]);

  const toggleAutoplay = () => {
    const next = !autoplay;
    setAutoplay(next);
    window.localStorage.setItem(AUTOPLAY_KEY, String(next));
  };

  const loadMore = async () => {
    if (!cursor) return;
    setLoadingMore(true);
    try {
      const r = await visionApi.list(cursor);
      setActive((prev) => [...prev, ...r.data]);
      setCursor(r.next_cursor);
      setHasMore(r.has_more);
    } finally {
      setLoadingMore(false);
    }
  };

  if (authLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p className="text-sm text-neutral-500">{t('loading')}</p>
      </main>
    );
  }

  const cur = active[idx] ?? null;

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link href="/" className="underline">{t('home')}</Link>
          <Link href="/vision/new" className="rounded bg-neutral-900 px-3 py-1 text-white">
            {t('newVisualGoal')}
          </Link>
        </div>
      </div>

      {stats && (
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label={t('stats.total')} value={stats.total} />
          <Stat label={t('stats.completed')} value={stats.completed} />
          <Stat label={t('stats.inProgress')} value={stats.in_progress} />
          <Stat label={t('stats.overall')} value={stats.overall_percentage + '%'} />
        </section>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <ToggleBtn active={view === 'carousel'} onClick={() => setView('carousel')} label={t('views.carousel')} />
        <ToggleBtn active={view === 'grid'} onClick={() => setView('grid')} label={t('views.grid')} />
        {view === 'carousel' && active.length > 1 && (
          <button
            type="button"
            onClick={toggleAutoplay}
            className={'ml-auto rounded border px-3 py-1 text-sm ' + (autoplay ? 'bg-neutral-900 text-white' : '')}
          >
            {t('autoplay.label')}: {autoplay ? t('autoplay.on') : t('autoplay.off')}
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-neutral-500">{t('loading')}</p>
      ) : active.length === 0 && completed.length === 0 ? (
        <p className="text-sm text-neutral-500">{t('empty')}</p>
      ) : (
        <>
          {active.length > 0 && view === 'carousel' && cur && (
            <section className="space-y-3">
              <CardLink goal={cur} large />
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIdx((i) => (i - 1 + active.length) % active.length)}
                  className="rounded border px-3 py-1 text-sm"
                >
                  ← {t('prev')}
                </button>
                <span className="text-sm text-neutral-500">{idx + 1} / {active.length}</span>
                <button
                  type="button"
                  onClick={() => setIdx((i) => (i + 1) % active.length)}
                  className="rounded border px-3 py-1 text-sm"
                >
                  {t('next')} →
                </button>
              </div>
            </section>
          )}

          {active.length > 0 && view === 'grid' && (
            <section>
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {active.map((g) => (
                  <li key={g.id}>
                    <CardLink goal={g} />
                  </li>
                ))}
              </ul>
              {hasMore && (
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={loadMore}
                  className="mt-3 rounded border px-3 py-1 text-sm disabled:opacity-50"
                >
                  {loadingMore ? t('loadingMore') : t('loadMore')}
                </button>
              )}
            </section>
          )}

          {completed.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold">{t('completedSection')}</h2>
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {completed.map((g) => (
                  <li key={g.id}>
                    <CardLink goal={g} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded border p-3">
      <div className="text-xs text-neutral-500">{label}</div>
      <div className="text-xl font-semibold">{value}</div>
    </div>
  );
}

function ToggleBtn({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={'rounded border px-3 py-1 text-sm ' + (active ? 'bg-neutral-900 text-white' : '')}
    >
      {label}
    </button>
  );
}

function CardLink({ goal, large }: { goal: VisualGoal; large?: boolean }) {
  const t = useTranslations('vision');
  const src = visionAssetUrl(goal.imageUrl);
  return (
    <Link
      href={'/vision/' + goal.id}
      className={'block overflow-hidden rounded border hover:bg-neutral-50 dark:hover:bg-neutral-900' + (large ? '' : ' h-full')}
    >
      <div className={'bg-neutral-100 dark:bg-neutral-800' + (large ? ' aspect-video' : ' aspect-video')}>
        {src && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={src} alt={goal.title} className="h-full w-full object-cover" />
        )}
      </div>
      <div className="space-y-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <p className={'font-medium' + (large ? ' text-lg' : ' text-sm')}>{goal.title}</p>
          <StatusBadge status={goal.status} />
        </div>
        {goal.description && (
          <p className="line-clamp-2 text-xs text-neutral-600 dark:text-neutral-400">{goal.description}</p>
        )}
        <div className="h-1.5 overflow-hidden rounded bg-neutral-200 dark:bg-neutral-800">
          <div className="h-full bg-neutral-900 dark:bg-neutral-100" style={{ width: goal.progress + '%' }} />
        </div>
        <div className="flex items-center justify-between text-xs text-neutral-500">
          <span>{goal.progress}%</span>
          {goal.targetDate && <span>{fmtDate(goal.targetDate)}</span>}
        </div>
      </div>
    </Link>
  );
}

function StatusBadge({ status }: { status: VisionStatus }) {
  const t = useTranslations('vision.status');
  const color =
    status === 'COMPLETED'
      ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
      : status === 'IN_PROGRESS'
        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
        : 'bg-neutral-100 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-300';
  return <span className={'shrink-0 rounded px-2 py-0.5 text-xs ' + color}>{t(status)}</span>;
}
