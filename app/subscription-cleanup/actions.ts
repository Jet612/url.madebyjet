'use server';

import { currentUser } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { getEntitlements } from '@/lib/entitlements';

export async function getSubscriptionStatus() {
  const entitlements = await getEntitlements();

  if (!entitlements) {
    throw new Error('User not found');
  }

  const { userId, ...plan } = entitlements;

  const count = await prisma.shortLink.count({
    where: {
      userId,
    },
  });

  return {
    ...plan,
    limit: plan.linkLimit,
    count,
    isOverLimit: count > plan.linkLimit,
  };
}

export async function getUserLinks() {
  const user = await currentUser();

  if (!user) {
    throw new Error('User not found');
  }

  const links = await prisma.shortLink.findMany({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: 'desc',
    },
    select: {
      id: true,
      shortCode: true,
      originalUrl: true,
      alias: true,
      createdAt: true,
      clicks: true,
    },
  });

  return links;
}

export async function deleteLinks(linkIds: string[]) {
  const user = await currentUser();

  if (!user) {
    throw new Error('User not found');
  }

  await prisma.shortLink.deleteMany({
    where: {
      id: {
        in: linkIds,
      },
      userId: user.id, // Ensure user owns the links
    },
  });

  revalidatePath('/subscription-cleanup');

  // Re-check status to see if we can redirect
  const status = await getSubscriptionStatus();
  if (!status.isOverLimit) {
    return { success: true, redirect: true };
  }

  return { success: true, redirect: false };
}
