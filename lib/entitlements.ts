import { auth, currentUser } from '@clerk/nextjs/server';
import { Entitlements, Feature, FREE_LINK_LIMIT } from './plans';

/**
 * Resolve what the signed-in user can do, based on their Clerk Billing features.
 * Users with `publicMetadata.admin === true` get everything.
 * Returns null when nobody is signed in.
 */
export async function getEntitlements(): Promise<(Entitlements & { userId: string }) | null> {
  const { userId, has } = await auth();
  if (!userId) return null;

  let unlimited = has({ feature: Feature.UNLIMITED_LINKS });
  let customSlugs = has({ feature: Feature.CUSTOM_SLUGS });
  let editLinks = has({ feature: Feature.EDIT_LINKS });

  if (!(unlimited && customSlugs && editLinks)) {
    const user = await currentUser();
    if (user?.publicMetadata?.admin === true) {
      unlimited = customSlugs = editLinks = true;
    }
  }

  const isPro = unlimited || customSlugs || editLinks;

  return {
    userId,
    plan: isPro ? 'pro' : 'free',
    linkLimit: unlimited ? Infinity : FREE_LINK_LIMIT,
    customSlugs,
    editLinks,
    clickHistory: isPro,
  };
}
