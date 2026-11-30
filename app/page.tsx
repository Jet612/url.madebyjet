'use client';

import React, { useState, useEffect } from 'react';
import { Link2, Loader2, Search, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '@clerk/nextjs';

import { ShortenedLink } from '../types';
import { Entitlements } from '../lib/plans';
import { isValidUrl } from '../utils/base62';
import LinkCard from '../components/LinkCard';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { getSubscriptionStatus } from './subscription-cleanup/actions';

export default function Home() {
  const { isSignedIn, isLoaded } = useUser();
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [links, setLinks] = useState<ShortenedLink[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState<string | React.ReactNode>('');
  const [slug, setSlug] = useState('');
  const [plan, setPlan] = useState<Entitlements | null>(null);

  // Fetch links from database when user is signed in
  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    const checkSubscription = async () => {
      try {
        const status = await getSubscriptionStatus();
        setPlan({
          plan: status.plan,
          linkLimit: status.linkLimit,
          customSlugs: status.customSlugs,
          editLinks: status.editLinks,
        });
        if (status.isOverLimit) {
          router.push('/subscription-cleanup');
        }
      } catch (err) {
        console.error('Error checking subscription:', err);
      }
    };

    const fetchLinks = async () => {
      setFetching(true);
      try {
        const response = await fetch('/api/links');
        if (response.ok) {
          const data = await response.json();
          setLinks(data);
        }
      } catch (err) {
        console.error('Error fetching links:', err);
      } finally {
        setFetching(false);
      }
    };

    checkSubscription();
    fetchLinks();
  }, [isLoaded, isSignedIn, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!url) return;
    if (!isValidUrl(url)) {
      setError('Please enter a valid URL (include http:// or https://)');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ originalUrl: url, ...(slug && { alias: slug }) }),
      });

      if (!response.ok) {
        const errorData = await response.json();

        if (errorData.code === 'LIMIT_REACHED' || errorData.code === 'PRO_REQUIRED') {
          setError(
            <span>
              {errorData.error}{' '}
              <Link href="/pricing" className="font-bold underline decoration-2 underline-offset-2">Upgrade to Pro</Link>
              {errorData.code === 'LIMIT_REACHED' ? ' for unlimited links.' : ' to unlock it.'}
            </span>
          );
          return;
        }

        throw new Error(errorData.error || 'Failed to create link. Please try again later.');
      }

      const newLink = await response.json();
      setLinks(prev => [newLink, ...prev]);
      setUrl('');
      setSlug('');
    } catch (err) {
      console.error('Full error:', err);
      // Show more detailed error message
      const errorMessage = (err instanceof Error && err.message) || 'Something went wrong. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/links/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setLinks(prev => prev.filter(l => l.id !== id));
      }
    } catch (err) {
      console.error('Error deleting link:', err);
    }
  };

  const handleVisit = async (id: string) => {
    try {
      await fetch(`/api/links/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ incrementClicks: true }),
      });

      // Optimistically update the UI
      setLinks(prev => prev.map(l =>
        l.id === id ? { ...l, clicks: l.clicks + 1 } : l
      ));
    } catch (err) {
      console.error('Error updating clicks:', err);
    }
  };

  // Returns an error message, or null on success
  const handleEdit = async (id: string, originalUrl: string): Promise<string | null> => {
    if (!isValidUrl(originalUrl)) {
      return 'Please enter a valid URL (include http:// or https://)';
    }

    try {
      const response = await fetch(`/api/links/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ originalUrl }),
      });
      const data = await response.json();

      if (!response.ok) {
        return data.error || 'Failed to update link.';
      }

      setLinks(prev => prev.map(l => (l.id === id ? data : l)));
      return null;
    } catch (err) {
      console.error('Error updating link:', err);
      return 'Something went wrong. Please try again.';
    }
  };

  const userLinks = isSignedIn ? links : [];
  const filteredLinks = userLinks.filter(link =>
    link.originalUrl.toLowerCase().includes(filter.toLowerCase()) ||
    (link.alias && link.alias.toLowerCase().includes(filter.toLowerCase())) ||
    link.shortCode.toLowerCase().includes(filter.toLowerCase())
  );

  const hasLinks = userLinks.length > 0;
  const canUseSlugs = plan?.customSlugs === true;

  return (
    <div className="flex min-h-screen flex-col">
      <Header variant="default" showPricing={true} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 sm:px-6">

        {/* Hero / Input Section */}
        <section className="relative pb-10 pt-6 sm:pb-12 sm:pt-10">
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, rotate: -10, scale: 0.8 }}
            animate={{ opacity: 1, rotate: 8, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.15 }}
            className="absolute right-0 top-12 hidden rounded-full border-2 border-ink bg-pop-green px-4 py-2.5 text-sm font-extrabold shadow-pop-sm sm:block"
          >
            + free QR codes
          </motion.div>

          <h1 className="text-[52px] font-extrabold leading-[0.92] tracking-[-0.045em] sm:text-7xl md:text-[84px]">
            Make your<br />links <span className="marker">tiny.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg font-medium leading-snug text-muted">
            Turn messy URLs into short links you&rsquo;d actually want to share.
          </p>

          <form onSubmit={handleSubmit} className="mt-8">
            <div className="flex items-center gap-2 rounded-2xl border-2 border-ink bg-white p-2 pl-4 shadow-pop-lg transition-shadow focus-within:shadow-[8px_8px_0_0_#111]">
              <Link2 size={18} strokeWidth={2.4} className="hidden shrink-0 text-faint sm:block" aria-hidden="true" />
              <input
                type="text"
                inputMode="url"
                autoComplete="off"
                aria-label="Long URL to shorten"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://paste-your-long-link.com"
                className="min-w-0 flex-1 bg-transparent py-2.5 font-mono text-sm outline-none placeholder:text-faint focus-visible:outline-none sm:text-[15px]"
              />
              <button
                type="submit"
                disabled={loading || !url}
                className="btn-pop shrink-0 bg-pop-pink px-4 py-3 text-[15px] sm:px-5"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} strokeWidth={2.6} />
                    <span className="hidden sm:inline">Shortening…</span>
                  </>
                ) : (
                  <>
                    Shorten<span className="hidden sm:inline"> it</span> <ArrowRight size={18} strokeWidth={2.6} />
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <label
                  className={`flex items-center rounded-xl border-2 border-ink bg-white font-mono text-sm transition-shadow focus-within:shadow-pop-sm ${canUseSlugs ? '' : 'opacity-60'}`}
                  title={canUseSlugs ? undefined : 'Custom slugs are a Pro feature'}
                >
                  <span className="select-none pl-3 text-faint">url.madebyjet.dev/</span>
                  <input
                    type="text"
                    autoComplete="off"
                    aria-label="Custom slug (optional)"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.replace(/\s/g, ''))}
                    disabled={!canUseSlugs}
                    maxLength={32}
                    placeholder="custom-slug"
                    className="w-32 bg-transparent py-2 pr-3 outline-none placeholder:text-faint focus-visible:outline-none disabled:cursor-not-allowed sm:w-40"
                  />
                </label>
                {plan && !canUseSlugs && (
                  <Link
                    href="/pricing"
                    className="rotate-3 rounded-full border-2 border-ink bg-pop-yellow px-2.5 py-0.5 text-xs font-extrabold shadow-pop-sm transition-transform hover:rotate-0"
                  >
                    PRO
                  </Link>
                )}
              </div>

              {plan && (
                plan.plan === 'pro' ? (
                  <p className="flex items-center gap-2 text-sm font-semibold text-muted">
                    <span className="rounded-full border-2 border-ink bg-pop-yellow px-2.5 py-0.5 text-xs font-extrabold text-ink">PRO</span>
                    {plan.linkLimit === Infinity ? 'Unlimited links' : `${userLinks.length} of ${plan.linkLimit} links used`}
                  </p>
                ) : (
                  <p className="text-sm font-semibold text-muted">
                    <span className="font-extrabold text-ink tabular-nums">{userLinks.length}</span> of {plan.linkLimit} links used ·{' '}
                    <Link href="/pricing" className="font-bold text-ink underline decoration-pop-pink decoration-2 underline-offset-2">
                      Go unlimited
                    </Link>
                  </p>
                )
              )}
            </div>

            <AnimatePresence>
              {error && (
                <motion.p
                  role="alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="mt-4 inline-block rounded-xl border-2 border-ink bg-pop-red px-3 py-2 text-sm font-semibold"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
          </form>
        </section>

        {/* List Section */}
        <section>
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <h2 className="flex items-center gap-2.5 text-3xl font-extrabold tracking-tight">
              Your links
              <span className="rounded-full bg-ink px-2.5 py-0.5 text-sm font-bold text-cream tabular-nums">{userLinks.length}</span>
            </h2>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" size={16} strokeWidth={2.4} aria-hidden="true" />
              <input
                type="search"
                aria-label="Search links"
                placeholder="Find a link"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full rounded-xl border-2 border-ink bg-white py-2 pl-9 pr-3 text-sm font-semibold outline-none transition-shadow placeholder:text-faint focus-visible:shadow-pop-sm focus-visible:outline-none sm:w-56"
              />
            </div>
          </div>

          <div className="grid gap-3.5">
            {fetching ? (
              [0, 1, 2].map((i) => (
                <div key={i} className="card-pop flex animate-pulse items-center gap-4 p-3.5" aria-hidden="true">
                  <div className="h-14 w-14 shrink-0 rounded-xl border-2 border-ink/10 bg-ink/5" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/3 rounded-md bg-ink/10" />
                    <div className="h-3 w-2/3 rounded-md bg-ink/5" />
                  </div>
                </div>
              ))
            ) : (
              <AnimatePresence mode="popLayout">
                {filteredLinks.length > 0 ? (
                  filteredLinks.map((link) => (
                    <LinkCard
                      key={link.id}
                      link={link}
                      onDelete={handleDelete}
                      onVisit={handleVisit}
                      onEdit={handleEdit}
                      canEdit={plan?.editLinks === true}
                    />
                  ))
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="rounded-2xl border-2 border-dashed border-ink bg-white/60 px-6 py-16 text-center"
                  >
                    <div className="mx-auto mb-4 grid h-14 w-14 -rotate-6 place-items-center rounded-xl border-2 border-ink bg-pop-yellow shadow-pop-sm">
                      <Link2 size={26} strokeWidth={2.6} aria-hidden="true" />
                    </div>
                    <h3 className="text-xl font-extrabold">{hasLinks ? 'No matches' : 'No links yet'}</h3>
                    <p className="mx-auto mt-1.5 max-w-xs font-medium text-muted">
                      {hasLinks
                        ? 'Try a different search term.'
                        : 'Paste a URL above to create your first short link.'}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
