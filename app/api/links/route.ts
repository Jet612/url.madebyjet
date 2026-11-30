import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { generateShortCode, isValidUrl } from '@/utils/base62';
import { getEntitlements } from '@/lib/entitlements';
import { validateSlug } from '@/lib/plans';

// GET - Fetch all links for the authenticated user
export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const links = await prisma.shortLink.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(links);
  } catch (error) {
    console.error('Error fetching links:', error);
    return NextResponse.json(
      { error: 'Failed to fetch links' },
      { status: 500 }
    );
  }
}

// POST - Create a new shortened link
export async function POST(request: NextRequest) {
  try {
    const entitlements = await getEntitlements();

    if (!entitlements) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const originalUrl = typeof body?.originalUrl === 'string' ? body.originalUrl.trim() : '';
    const alias = typeof body?.alias === 'string' ? body.alias.trim() : '';

    if (!originalUrl) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      );
    }

    if (!isValidUrl(originalUrl)) {
      return NextResponse.json(
        { error: 'Please enter a valid URL (include http:// or https://)' },
        { status: 400 }
      );
    }

    if (alias) {
      if (!entitlements.customSlugs) {
        return NextResponse.json(
          { error: 'Custom slugs are a Pro feature.', code: 'PRO_REQUIRED' },
          { status: 403 }
        );
      }

      const slugError = validateSlug(alias);
      if (slugError) {
        return NextResponse.json({ error: slugError }, { status: 400 });
      }
    }

    const count = await prisma.shortLink.count({
      where: {
        userId: entitlements.userId,
      },
    });

    if (count >= entitlements.linkLimit) {
      return NextResponse.json(
        {
          error: `You have reached your limit of ${entitlements.linkLimit} links.`,
          code: 'LIMIT_REACHED'
        },
        { status: 403 }
      );
    }

    let shortCode: string;

    if (alias) {
      const taken = await prisma.shortLink.findUnique({ where: { shortCode: alias } });
      if (taken) {
        return NextResponse.json(
          { error: 'That slug is already taken. Please pick another.', code: 'SLUG_TAKEN' },
          { status: 409 }
        );
      }
      shortCode = alias;
    } else {
      // Generate a unique short code
      shortCode = generateShortCode();
      let attempts = 0;

      while (await prisma.shortLink.findUnique({ where: { shortCode } })) {
        if (++attempts >= 10) {
          return NextResponse.json(
            { error: 'Failed to generate unique short code' },
            { status: 500 }
          );
        }
        shortCode = generateShortCode();
      }
    }

    const link = await prisma.shortLink.create({
      data: {
        userId: entitlements.userId,
        originalUrl,
        shortCode,
        alias: alias || null,
      },
    });

    return NextResponse.json(link);
  } catch (error) {
    console.error('Error creating link:', error);
    const err = error as { code?: string; message?: string } | null;

    // Check for common Prisma errors
    if (err?.code === 'P1001') {
      return NextResponse.json(
        { error: 'Cannot reach database. Check your DATABASE_URL environment variable.' },
        { status: 500 }
      );
    }

    if (err?.code === 'P2002') {
      return NextResponse.json(
        { error: 'That short link is already taken. Please try again.', code: 'SLUG_TAKEN' },
        { status: 409 }
      );
    }

    // Return more detailed error message in development
    const errorMessage = process.env.NODE_ENV === 'development'
      ? `${err?.message || 'Failed to create link'} (Code: ${err?.code || 'N/A'})`
      : err?.message || 'Failed to create link';

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

