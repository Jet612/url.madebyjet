import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getEntitlements } from '@/lib/entitlements';
import type { LinkStats, RankedItem } from '@/types';

const DAYS = 30;
const TOP_N = 5;

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

/** Largest first, top N kept, the rest folded into a single "other" row. */
function rank(groups: { key: string | null; clicks: number }[]): RankedItem[] {
  const sorted = [...groups].sort((a, b) => b.clicks - a.clicks);
  const top: RankedItem[] = sorted.slice(0, TOP_N);
  const rest = sorted.slice(TOP_N).reduce((sum, g) => sum + g.clicks, 0);
  if (rest > 0) top.push({ key: '__other__', clicks: rest });
  return top;
}

// GET - Click history for one link (Pro)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const entitlements = await getEntitlements();
    const { id } = await params;

    if (!entitlements) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const link = await prisma.shortLink.findUnique({ where: { id } });

    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    if (link.userId !== entitlements.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (!entitlements.clickHistory) {
      return NextResponse.json(
        { error: 'Click history is a Pro feature.', code: 'PRO_REQUIRED' },
        { status: 403 }
      );
    }

    // Window: the last 30 UTC days, including today
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const since = new Date(today);
    since.setUTCDate(since.getUTCDate() - (DAYS - 1));
    const where = { linkId: id, createdAt: { gte: since } };

    const [daily, referrers, countries, devices] = await Promise.all([
      prisma.$queryRaw<{ day: Date; clicks: number }[]>`
        SELECT date_trunc('day', "createdAt") AS day, COUNT(*)::int AS clicks
        FROM "ClickEvent"
        WHERE "linkId" = ${id} AND "createdAt" >= ${since}
        GROUP BY 1
        ORDER BY 1`,
      prisma.clickEvent.groupBy({ by: ['referrer'], where, _count: { _all: true } }),
      prisma.clickEvent.groupBy({ by: ['country'], where, _count: { _all: true } }),
      prisma.clickEvent.groupBy({ by: ['device'], where, _count: { _all: true } }),
    ]);

    const byDay = new Map(daily.map((row) => [dayKey(new Date(row.day)), row.clicks]));
    const days = Array.from({ length: DAYS }, (_, i) => {
      const date = new Date(since);
      date.setUTCDate(since.getUTCDate() + i);
      const key = dayKey(date);
      return { date: key, clicks: byDay.get(key) ?? 0 };
    });

    const stats: LinkStats = {
      days,
      last30: days.reduce((sum, d) => sum + d.clicks, 0),
      last7: days.slice(-7).reduce((sum, d) => sum + d.clicks, 0),
      referrers: rank(referrers.map((g) => ({ key: g.referrer, clicks: g._count._all }))),
      countries: rank(countries.map((g) => ({ key: g.country, clicks: g._count._all }))),
      devices: rank(devices.map((g) => ({ key: g.device, clicks: g._count._all }))),
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching link stats:', error);
    return NextResponse.json(
      { error: 'Failed to load click history' },
      { status: 500 }
    );
  }
}
