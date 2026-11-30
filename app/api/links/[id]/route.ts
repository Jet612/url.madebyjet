import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { getEntitlements } from '@/lib/entitlements';
import { isValidUrl } from '@/utils/base62';

// DELETE - Delete a link
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    const { id } = await params;

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const link = await prisma.shortLink.findUnique({
      where: { id },
    });

    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    if (link.userId !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.shortLink.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting link:', error);
    return NextResponse.json(
      { error: 'Failed to delete link' },
      { status: 500 }
    );
  }
}

// PATCH - Update a link (increment clicks, or change its destination on Pro)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    const body = await request.json().catch(() => null);
    const { id } = await params;

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const link = await prisma.shortLink.findUnique({
      where: { id },
    });

    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    if (link.userId !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    let originalUrl: string | undefined;

    if (body?.originalUrl !== undefined) {
      const entitlements = await getEntitlements();
      if (!entitlements?.editLinks) {
        return NextResponse.json(
          { error: 'Editing links is a Pro feature.', code: 'PRO_REQUIRED' },
          { status: 403 }
        );
      }

      const nextUrl = typeof body.originalUrl === 'string' ? body.originalUrl.trim() : '';
      if (!isValidUrl(nextUrl)) {
        return NextResponse.json(
          { error: 'Please enter a valid URL (include http:// or https://)' },
          { status: 400 }
        );
      }
      originalUrl = nextUrl;
    }

    const updatedLink = await prisma.shortLink.update({
      where: { id },
      data: {
        ...(body?.incrementClicks && { clicks: { increment: 1 } }),
        ...(originalUrl && { originalUrl }),
      },
    });

    return NextResponse.json(updatedLink);
  } catch (error) {
    console.error('Error updating link:', error);
    return NextResponse.json(
      { error: 'Failed to update link' },
      { status: 500 }
    );
  }
}
