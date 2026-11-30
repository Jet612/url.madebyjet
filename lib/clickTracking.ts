// Helpers for recording visits to short links without storing personal data.

const BOT_PATTERN =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|quora link|skypeuripreview|whatsapp|telegram|discord|slack|vkshare|headless|lighthouse|curl|wget|python-requests|axios|node-fetch|go-http-client/i;

/** Link-preview bots and crawlers shouldn't count as clicks. */
export function isBot(userAgent: string): boolean {
  return !userAgent || BOT_PATTERN.test(userAgent);
}

export function deviceType(userAgent: string): 'mobile' | 'tablet' | 'desktop' {
  if (/ipad|tablet|kindle|silk|playbook|(android(?!.*mobile))/i.test(userAgent)) return 'tablet';
  if (/mobi|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(userAgent)) return 'mobile';
  return 'desktop';
}

/** Hostname of the referring page (without "www."), or null when there isn't one. */
export function referrerHost(referer: string | null): string | null {
  if (!referer) return null;
  try {
    return new URL(referer).hostname.replace(/^www\./, '') || null;
  } catch {
    return null;
  }
}

/** Vercel sets this from the visitor's IP; the IP itself is never stored. */
export function countryCode(value: string | null): string | null {
  return value && /^[A-Z]{2}$/.test(value) ? value : null;
}
