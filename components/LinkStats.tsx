'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import type { LinkStats as Stats, RankedItem } from '../types';

interface LinkStatsProps {
  linkId: string;
  allTimeClicks: number;
  canView: boolean;
}

const regionNames =
  typeof Intl !== 'undefined' && 'DisplayNames' in Intl
    ? new Intl.DisplayNames(['en'], { type: 'region' })
    : null;

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
const formatCount = (n: number) => (n < 10000 ? n.toLocaleString() : compact.format(n));

const formatDay = (isoDate: string) =>
  new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

function flag(code: string) {
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

function sourceLabel(key: string | null) {
  if (key === '__other__') return 'Other';
  return key ?? 'Direct or unknown';
}

function countryLabel(key: string | null) {
  if (key === '__other__') return 'Other';
  if (!key) return 'Unknown';
  return `${flag(key)} ${regionNames?.of(key) ?? key}`;
}

function deviceLabel(key: string | null) {
  if (key === '__other__') return 'Other';
  if (!key) return 'Unknown';
  return key.charAt(0).toUpperCase() + key.slice(1);
}

/** Round the axis max up to a clean number with an integer midpoint. */
function niceMax(max: number) {
  if (max <= 2) return 2;
  const magnitude = 10 ** Math.floor(Math.log10(max));
  for (const step of [2, 4, 6, 8, 10]) {
    if (step * magnitude >= max) return step * magnitude;
  }
  return 10 * magnitude;
}

function ColumnChart({ days }: { days: Stats['days'] }) {
  const [active, setActive] = useState<number | null>(null);
  const top = niceMax(Math.max(...days.map((d) => d.clicks)));
  const activeDay = active !== null ? days[active] : null;

  // Keep the tooltip inside the chart near the edges
  const tooltipAlign =
    active === null ? '' : active < 4 ? 'translate-x-0' : active > days.length - 5 ? '-translate-x-full' : '-translate-x-1/2';
  const tooltipLeft =
    active === null ? 0 : active < 4 ? (active / days.length) * 100 : active > days.length - 5 ? ((active + 1) / days.length) * 100 : ((active + 0.5) / days.length) * 100;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const delta = e.key === 'ArrowRight' ? 1 : -1;
      setActive((i) => Math.min(days.length - 1, Math.max(0, (i ?? days.length) + delta)));
    } else if (e.key === 'Escape') {
      setActive(null);
    }
  };

  return (
    <div>
      <div className="flex gap-2">
        <div aria-hidden="true" className="relative h-32 w-8 shrink-0 text-right text-[10px] font-semibold tabular-nums text-faint">
          <span className="absolute right-0 top-0 -translate-y-1/2">{formatCount(top)}</span>
          <span className="absolute right-0 top-1/2 -translate-y-1/2">{formatCount(top / 2)}</span>
          <span className="absolute bottom-0 right-0 translate-y-1/2">0</span>
        </div>

        <div
          tabIndex={0}
          role="group"
          aria-label="Clicks per day for the last 30 days. Use the left and right arrow keys to read each day."
          onKeyDown={handleKeyDown}
          onMouseLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
          className="relative h-32 flex-1 rounded-sm focus-visible:outline-offset-4"
        >
          <div aria-hidden="true" className="absolute inset-x-0 top-0 border-t border-ink/10" />
          <div aria-hidden="true" className="absolute inset-x-0 top-1/2 border-t border-ink/10" />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 border-t border-ink/30" />

          <div aria-hidden="true" className="absolute inset-0 flex items-end gap-[2px]">
            {days.map((day, i) => (
              <div
                key={day.date}
                onMouseEnter={() => setActive(i)}
                className="flex h-full flex-1 items-end justify-center"
              >
                <div
                  className={`w-full max-w-[24px] rounded-t-[4px] transition-colors ${active === i ? 'bg-ink' : 'bg-pop-blue'}`}
                  style={{ height: day.clicks ? `max(2px, ${(day.clicks / top) * 100}%)` : 0 }}
                />
              </div>
            ))}
          </div>

          {activeDay && (
            <div
              role="status"
              className={`pointer-events-none absolute top-0 z-10 -translate-y-[calc(100%+6px)] whitespace-nowrap rounded-lg border-2 border-ink bg-white px-2.5 py-1 shadow-pop-sm ${tooltipAlign}`}
              style={{ left: `${tooltipLeft}%` }}
            >
              <span className="text-sm font-extrabold tabular-nums">{activeDay.clicks.toLocaleString()}</span>
              <span className="ml-1.5 text-xs font-semibold text-muted">
                {activeDay.clicks === 1 ? 'click' : 'clicks'} · {formatDay(activeDay.date)}
              </span>
            </div>
          )}
        </div>
      </div>
      <div aria-hidden="true" className="mt-1.5 flex justify-between pl-10 text-[11px] font-semibold text-faint">
        <span>{formatDay(days[0].date)}</span>
        <span>Today</span>
      </div>

      <table className="sr-only">
        <caption>Clicks per day, last 30 days (UTC)</caption>
        <thead>
          <tr><th scope="col">Date</th><th scope="col">Clicks</th></tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.date}><td>{formatDay(day.date)}</td><td>{day.clicks}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RankedList({ title, items, label }: { title: string; items: RankedItem[]; label: (key: string | null) => string }) {
  const max = Math.max(1, ...items.map((i) => i.clicks));

  return (
    <div className="min-w-0">
      <h4 className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-muted">{title}</h4>
      {items.length === 0 ? (
        <p className="text-sm font-medium text-faint">No data yet</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.key ?? 'unknown'}>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="truncate font-semibold">{label(item.key)}</span>
                <span className="shrink-0 font-extrabold tabular-nums">{formatCount(item.clicks)}</span>
              </div>
              <div
                aria-hidden="true"
                className="mt-1 h-1.5 rounded-r-[3px] bg-pop-blue"
                style={{ width: `${Math.max(4, (item.clicks / max) * 100)}%` }}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function LinkStats({ linkId, allTimeClicks, canView }: LinkStatsProps) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(canView);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!canView) return;
    const controller = new AbortController();

    (async () => {
      try {
        const response = await fetch(`/api/links/${linkId}/stats`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to load click history');
        setStats(data);
        setError('');
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Failed to load click history');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [linkId, canView, reloadKey]);

  if (!canView) {
    return (
      <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-between sm:text-left">
        <div>
          <p className="text-base font-extrabold">See who&rsquo;s clicking</p>
          <p className="mt-0.5 text-sm font-medium text-muted">
            Clicks per day, top sources, countries and devices. Available on Pro.
          </p>
        </div>
        <Link href="/pricing" className="btn-pop shrink-0 bg-pop-yellow px-4 py-2 text-sm">
          See Pro
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-10 text-sm font-semibold text-muted">
        <Loader2 size={18} strokeWidth={2.6} className="animate-spin" /> Loading click history…
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <p className="text-sm font-semibold">{error || 'Failed to load click history'}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setReloadKey((k) => k + 1);
          }}
          className="btn-pop bg-white px-3 py-1.5 text-sm"
        >
          Try again
        </button>
      </div>
    );
  }

  return <StatsView stats={stats} allTimeClicks={allTimeClicks} />;
}

/** Presentational view of a link's click history. */
export function StatsView({ stats, allTimeClicks }: { stats: Stats; allTimeClicks: number }) {
  const tiles = [
    { label: 'Last 7 days', value: stats.last7 },
    { label: 'Last 30 days', value: stats.last30 },
    { label: 'All time', value: allTimeClicks },
  ];

  return (
    <div>
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <p className="text-base font-extrabold">Click history</p>
        <p className="text-xs font-semibold text-muted">Last 30 days · UTC</p>
      </div>

      <div className="mb-5 grid grid-cols-3 gap-2">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-xl border-2 border-ink bg-cream px-3 py-2">
            <p className="text-xl font-extrabold leading-tight tabular-nums">{formatCount(tile.value)}</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{tile.label}</p>
          </div>
        ))}
      </div>

      {stats.last30 === 0 ? (
        <p className="rounded-xl border-2 border-dashed border-ink/40 px-4 py-8 text-center text-sm font-semibold text-muted">
          No clicks in the last 30 days yet. Share your link to start seeing activity here.
        </p>
      ) : (
        <>
          <ColumnChart days={stats.days} />
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            <RankedList title="Top sources" items={stats.referrers} label={sourceLabel} />
            <RankedList title="Countries" items={stats.countries} label={countryLabel} />
            <RankedList title="Devices" items={stats.devices} label={deviceLabel} />
          </div>
        </>
      )}

      <p className="mt-5 text-xs font-medium text-faint">
        Bots and link previews aren&rsquo;t counted. History started when this feature launched, so older clicks only show in All time.
      </p>
    </div>
  );
}
