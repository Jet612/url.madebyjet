'use client';

import React from 'react';
import { PricingTable, useUser } from '@clerk/nextjs';
import { AlertTriangle } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

const FAQS = [
  {
    q: 'What do I get with Pro?',
    a: 'Unlimited links, custom slugs (like url.madebyjet.dev/launch), and the ability to change where a link points without changing the short link or QR code.',
  },
  {
    q: 'Can I change plans later?',
    a: 'Yes, you can upgrade or downgrade your plan at any time.',
  },
  {
    q: 'What happens to my links if I cancel?',
    a: 'Your links keep working. The Free plan allows 25 links, so if you have more than that you will be asked to choose which ones to keep. Custom slugs you already made keep working too.',
  },
];

export default function PricingPage() {
  const { user } = useUser();
  const isAdmin = user?.publicMetadata?.admin === true;

  return (
    <div className="flex min-h-screen flex-col">
      <Header variant="default" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 md:py-14">

        {/* Hero */}
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h1 className="text-5xl font-extrabold leading-[0.95] tracking-[-0.045em] sm:text-6xl md:text-7xl">
            Pick your <span className="marker">plan.</span>
          </h1>
          <p className="mt-5 text-lg font-medium text-muted">
            Choose the plan that fits your needs. No hidden fees.
          </p>

          {isAdmin && (
            <div className="mt-8 inline-flex -rotate-1 items-center gap-2 rounded-xl border-2 border-ink bg-pop-yellow px-4 py-2.5 font-bold shadow-pop-sm">
              <AlertTriangle className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
              <p>You have the admin role, so you&rsquo;re on the unlimited plan</p>
            </div>
          )}
        </div>

        {/* Pricing Table */}
        <div className="flex w-full justify-center">
          <PricingTable newSubscriptionRedirectUrl="/subscription-cleanup" />
        </div>

        {/* FAQ */}
        <section className="mx-auto mt-20 max-w-3xl">
          <h2 className="mb-6 text-center text-3xl font-extrabold tracking-tight">Frequently asked questions</h2>
          <div className="grid gap-4">
            {FAQS.map(({ q, a }) => (
              <div key={q} className="card-pop p-5 sm:p-6">
                <h3 className="text-lg font-extrabold">{q}</h3>
                <p className="mt-1.5 font-medium text-muted">{a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
