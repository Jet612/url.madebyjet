/** Number of links a user on the Free plan can create. */
export const FREE_LINK_LIMIT = 25;

/**
 * Feature slugs attached to the Pro plan in Clerk Billing.
 * These must match the feature "keys" in the Clerk dashboard exactly.
 */
export enum Feature {
  UNLIMITED_LINKS = 'unlimited_urls',
  CUSTOM_SLUGS = 'custom_slugs',
  EDIT_LINKS = 'edit_links',
}

export type PlanName = 'free' | 'pro';

export interface Entitlements {
  plan: PlanName;
  /** Maximum number of links; Infinity when unlimited. */
  linkLimit: number;
  customSlugs: boolean;
  editLinks: boolean;
  /** Clicks over time, top sources, countries and devices. Included with any Pro feature. */
  clickHistory: boolean;
}

/** Allowed characters/length for short codes and custom slugs. */
export const SLUG_PATTERN = /^[a-zA-Z0-9_-]{3,32}$/;

/** Paths used by the app itself, which a custom slug must not shadow. */
const RESERVED_SLUGS = new Set([
  'api',
  'app',
  'admin',
  'dashboard',
  'ingest',
  'pricing',
  'privacy',
  'terms',
  'sign-in',
  'sign-up',
  'login',
  'signup',
  'subscription-cleanup',
  'settings',
  'account',
]);

/** Returns an error message when the slug can't be used, otherwise null. */
export function validateSlug(slug: string): string | null {
  if (!SLUG_PATTERN.test(slug)) {
    return 'Slugs must be 3–32 characters: letters, numbers, - or _.';
  }
  if (RESERVED_SLUGS.has(slug.toLowerCase())) {
    return 'That slug is reserved. Please pick another.';
  }
  return null;
}
