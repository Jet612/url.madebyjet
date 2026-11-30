import { NextRequest, NextResponse, after } from 'next/server';
import { prisma } from '@/lib/prisma';
import { SLUG_PATTERN } from '@/lib/plans';
import { countryCode, deviceType, isBot, referrerHost } from '@/lib/clickTracking';

// GET - Redirect to original URL
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ shortCode: string }> }
) {
  try {
    const { shortCode } = await params;

    // Validate short code format (generated codes and custom slugs)
    if (!SLUG_PATTERN.test(shortCode)) {
      return NextResponse.redirect(new URL('/', request.url));
    }

    const link = await prisma.shortLink.findUnique({
      where: { shortCode },
    });

    if (!link) {
      // Return 404 instead of redirecting to prevent information leakage
      return new NextResponse('Link not found', { status: 404 });
    }

    const userAgent = request.headers.get('user-agent') ?? '';

    if (!isBot(userAgent)) {
      const event = {
        linkId: link.id,
        referrer: referrerHost(request.headers.get('referer')),
        country: countryCode(request.headers.get('x-vercel-ip-country')),
        device: deviceType(userAgent),
      };

      // Record the click after the redirect is sent so it never slows the visitor down
      after(async () => {
        try {
          await prisma.shortLink.update({
            where: { id: link.id },
            data: { clicks: { increment: 1 } },
          });
        } catch (err) {
          console.error('Error updating clicks:', err);
        }

        try {
          await prisma.clickEvent.create({ data: event });
        } catch (err) {
          console.error('Error recording click event:', err);
        }
      });
    }

    return NextResponse.redirect(link.originalUrl);
  } catch (error) {
    console.error('Error redirecting:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}
