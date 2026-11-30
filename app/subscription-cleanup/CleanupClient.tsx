'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteLinks } from './actions';
import { Trash2, AlertCircle, ExternalLink, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Link {
  id: string;
  shortCode: string;
  originalUrl: string;
  alias?: string | null;
  clicks: number;
  createdAt: Date;
}

interface CleanupClientProps {
  initialLinks: Link[];
  limit: number;
  count: number;
  plan: string;
}

export default function CleanupClient({
  initialLinks,
  limit,
  count,
  plan,
}: CleanupClientProps) {
  const [links, setLinks] = useState(initialLinks);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const currentCount = links.length;
  const overLimitBy = Math.max(0, currentCount - limit);
  const selectedCount = selectedIds.size;
  const remainingAfterDelete = currentCount - selectedCount;
  const willBeUnderLimit = remainingAfterDelete <= limit;

  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleDelete = async () => {
    if (selectedIds.size === 0) return;

    setIsDeleting(true);
    try {
      const result = await deleteLinks(Array.from(selectedIds));

      if (result.redirect) {
        router.push('/');
        return;
      }

      // Update local state if not redirected
      const newLinks = links.filter(link => !selectedIds.has(link.id));
      setLinks(newLinks);
      setSelectedIds(new Set());

      // If we are now under limit (though the action should have handled redirect if so, 
      // but maybe network latency or something), check locally
      if (newLinks.length <= limit) {
        router.push('/');
      }

    } catch (error) {
      console.error('Failed to delete links', error);
      alert('Failed to delete links. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const limitLabel = limit === Infinity ? 'unlimited' : limit;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="card-pop mb-8 p-5 sm:p-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="grid h-14 w-14 shrink-0 -rotate-6 place-items-center rounded-xl border-2 border-ink bg-pop-red shadow-pop-sm">
            <AlertCircle className="h-7 w-7" strokeWidth={2.4} aria-hidden="true" />
          </div>
          <div>
            <h1 className="mb-2 text-3xl font-extrabold tracking-tight sm:text-4xl">You&rsquo;re over your link limit</h1>
            <p className="font-medium leading-relaxed text-muted">
              Your current plan (<span className="font-bold capitalize text-ink">{plan.replace(/_/g, ' ')}</span>) allows for <span className="font-bold text-ink">{limitLabel}</span> links, but you currently have <span className="font-bold text-ink">{count}</span>.
            </p>
            <p className="mt-2 font-medium text-muted">
              Please delete at least <span className="rounded-md bg-pop-red px-1.5 font-extrabold text-ink">{overLimitBy}</span> links to continue using your dashboard.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-xl border-2 border-ink bg-cream p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5 text-sm font-semibold text-muted">
            <div>
              Selected <span className="ml-1 font-extrabold text-ink tabular-nums">{selectedCount}</span>
            </div>
            <div>
              Remaining{' '}
              <span className={`ml-1 rounded-md px-1.5 font-extrabold tabular-nums ${willBeUnderLimit ? 'bg-pop-green text-ink' : 'bg-pop-red text-ink'}`}>
                {remainingAfterDelete}
              </span>
              <span className="ml-1 text-faint">/ {limit === Infinity ? '∞' : limit}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDelete}
            disabled={!willBeUnderLimit || isDeleting || selectedCount === 0}
            className="btn-pop bg-pop-pink px-5 py-2.5"
          >
            {isDeleting ? 'Deleting…' : (
              <>
                <Trash2 size={18} strokeWidth={2.4} aria-hidden="true" />
                Delete selected &amp; continue
              </>
            )}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <AnimatePresence>
          {links.map((link) => {
            const selected = selectedIds.has(link.id);
            return (
              <motion.div
                key={link.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                role="checkbox"
                aria-checked={selected}
                tabIndex={0}
                onClick={() => toggleSelection(link.id)}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    toggleSelection(link.id);
                  }
                }}
                className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-ink p-4 transition-[background-color,box-shadow] duration-150 ${selected ? 'bg-pop-red shadow-pop' : 'bg-white shadow-pop-sm hover:shadow-pop'}`}
              >
                <div
                  aria-hidden="true"
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 border-ink transition-colors ${selected ? 'bg-pop-pink' : 'bg-white'}`}
                >
                  {selected && <Check size={14} strokeWidth={3.5} />}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="truncate font-mono font-bold">
                      {link.alias || link.shortCode}
                    </span>
                    <span className="text-xs text-faint">•</span>
                    <span className="text-xs font-semibold text-muted">
                      {new Date(link.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm font-medium text-muted">
                    <span className="truncate">{link.originalUrl}</span>
                    <a
                      href={link.originalUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      aria-label="Open original URL"
                      className="shrink-0 rounded p-1 text-faint transition-colors hover:text-ink"
                    >
                      <ExternalLink size={13} strokeWidth={2.4} />
                    </a>
                  </div>
                </div>

                <div className="shrink-0 rounded-xl border-2 border-ink bg-cream px-3 py-1 text-center">
                  <p className="font-extrabold leading-tight tabular-nums">{link.clicks.toLocaleString()}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted">clicks</p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
