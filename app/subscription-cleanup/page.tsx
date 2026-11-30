import React from 'react';
import { redirect } from 'next/navigation';
import { getSubscriptionStatus, getUserLinks } from './actions';
import CleanupClient from './CleanupClient';
import Header from '../../components/Header';

export const dynamic = 'force-dynamic';

export default async function CleanupPage() {
  const status = await getSubscriptionStatus();

  if (!status.isOverLimit) {
    redirect('/');
  }

  const links = await getUserLinks();

  return (
    <div className="min-h-screen">
      <Header variant="disabled" sticky={true} />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
        <CleanupClient
          initialLinks={links}
          limit={status.limit}
          count={status.count}
          plan={status.plan}
        />
      </main>
    </div>
  );
}
