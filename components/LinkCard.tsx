import React, { useState } from 'react';
import { ShortenedLink } from '../types';
import Link from 'next/link';
import { Copy, ExternalLink, Trash2, Check, QrCode, Download, Pencil, Loader2, BarChart3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeCanvas } from 'qrcode.react';
import LinkStats from './LinkStats';

interface LinkCardProps {
  link: ShortenedLink;
  onDelete: (id: string) => void;
  onVisit: (id: string) => void;
  /** Saves a new destination; resolves to an error message or null on success. */
  onEdit: (id: string, originalUrl: string) => Promise<string | null>;
  canEdit: boolean;
  canViewStats: boolean;
}

type Panel = 'qr' | 'edit' | 'stats' | null;

const CHIP_COLORS = ['bg-pop-yellow', 'bg-pop-blue', 'bg-pop-green', 'bg-pop-pink'];

// Stable color per link so chips don't reshuffle when the list changes
function chipColor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return CHIP_COLORS[hash % CHIP_COLORS.length];
}

const ICON = { size: 16, strokeWidth: 2.4, 'aria-hidden': true } as const;

const LinkCard: React.FC<LinkCardProps> = ({ link, onDelete, onVisit, onEdit, canEdit, canViewStats }) => {
  const [copied, setCopied] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [qrCopied, setQrCopied] = useState(false);
  const [draftUrl, setDraftUrl] = useState(link.originalUrl);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');

  const togglePanel = (next: Exclude<Panel, null>) => {
    setPanel(panel === next ? null : next);
    if (next === 'edit') {
      setDraftUrl(link.originalUrl);
      setEditError('');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextUrl = draftUrl.trim();
    if (nextUrl === link.originalUrl) {
      setPanel(null);
      return;
    }
    setSaving(true);
    const err = await onEdit(link.id, nextUrl);
    setSaving(false);
    if (err) {
      setEditError(err);
    } else {
      setPanel(null);
    }
  };

  const slug = link.alias || link.shortCode;
  const displayUrl = `https://url.madebyjet.dev/${slug}`;
  const qrId = `qr-${link.id}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(displayUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadQr = () => {
    const canvas = document.getElementById(qrId) as HTMLCanvasElement;
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.download = `qr-${slug}.png`;
      a.href = url;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const copyQrImage = async () => {
    const canvas = document.getElementById(qrId) as HTMLCanvasElement;
    if (canvas) {
      try {
        canvas.toBlob(async (blob) => {
          if (blob) {
            await navigator.clipboard.write([
              new ClipboardItem({
                [blob.type]: blob,
              }),
            ]);
            setQrCopied(true);
            setTimeout(() => setQrCopied(false), 2000);
          }
        });
      } catch (err) {
        console.error('Failed to copy QR code', err);
      }
    }
  };

  // Open through the short link so the visit is recorded like any other click
  const handleVisit = () => {
    onVisit(link.id);
    window.open(displayUrl, '_blank');
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
      className="card-pop p-3 transition-shadow hover:shadow-pop-lg sm:p-3.5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
          <div
            aria-hidden="true"
            className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-ink text-xl font-extrabold sm:h-14 sm:w-14 sm:text-[22px] ${chipColor(link.id)}`}
          >
            {slug.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate font-mono text-[15px] font-bold">
              <span className="hidden font-medium text-faint sm:inline">url.madebyjet.dev/</span>
              <span className="font-medium text-faint sm:hidden">/</span>
              {slug}
            </p>
            <p className="mt-0.5 truncate text-[13.5px] font-medium text-muted" title={link.originalUrl}>
              {link.originalUrl.replace(/^https?:\/\//, '')}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <button
            type="button"
            onClick={() => togglePanel('stats')}
            aria-expanded={panel === 'stats'}
            aria-label={`${link.clicks.toLocaleString()} clicks. Show click history`}
            title="Click history"
            className={`min-w-[68px] rounded-xl border-2 border-ink px-3 py-1 text-center transition-[transform,box-shadow,background-color] duration-150 hover:-translate-y-px hover:shadow-pop-sm active:translate-y-0 active:shadow-none ${panel === 'stats' ? 'bg-pop-blue shadow-pop-sm' : 'bg-cream hover:bg-pop-blue'}`}
          >
            <span className="block text-lg font-extrabold leading-tight tabular-nums sm:text-xl">{link.clicks.toLocaleString()}</span>
            <span className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider text-muted">
              <BarChart3 size={10} strokeWidth={3} aria-hidden="true" /> clicks
            </span>
          </button>

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => togglePanel('qr')}
              className={`icon-btn ${panel === 'qr' ? 'bg-pop-yellow shadow-pop-sm' : 'hover:bg-pop-yellow'}`}
              aria-label="Show QR code"
              aria-expanded={panel === 'qr'}
              title="QR code"
            >
              <QrCode {...ICON} />
            </button>
            <button
              type="button"
              onClick={() => togglePanel('edit')}
              className={`icon-btn ${panel === 'edit' ? 'bg-pop-pink shadow-pop-sm' : 'hover:bg-pop-pink'}`}
              aria-label="Change destination"
              aria-expanded={panel === 'edit'}
              title="Change destination"
            >
              <Pencil {...ICON} />
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className={`icon-btn ${copied ? 'bg-pop-green' : 'hover:bg-pop-green'}`}
              aria-label={copied ? 'Copied' : 'Copy short link'}
              title="Copy short link"
            >
              {copied ? <Check {...ICON} /> : <Copy {...ICON} />}
            </button>
            <button
              type="button"
              onClick={handleVisit}
              className="icon-btn hover:bg-pop-blue"
              aria-label="Open link"
              title="Open link"
            >
              <ExternalLink {...ICON} />
            </button>
            <button
              type="button"
              onClick={() => onDelete(link.id)}
              className="icon-btn bg-pop-red hover:bg-pop-red-strong"
              aria-label="Delete link"
              title="Delete link"
            >
              <Trash2 {...ICON} />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false} mode="wait">
        {panel === 'edit' && (
          <motion.div
            key="edit"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 border-t-2 border-dashed border-ink pt-4">
              {canEdit ? (
                <form onSubmit={handleSave}>
                  <label htmlFor={`edit-${link.id}`} className="text-base font-extrabold">
                    Change where this link points
                  </label>
                  <p className="mt-0.5 text-xs font-medium text-muted">
                    The short link and QR code stay the same.
                  </p>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      id={`edit-${link.id}`}
                      type="text"
                      inputMode="url"
                      autoComplete="off"
                      value={draftUrl}
                      onChange={(e) => setDraftUrl(e.target.value)}
                      className="min-w-0 flex-1 rounded-xl border-2 border-ink bg-white px-3 py-2 font-mono text-sm outline-none transition-shadow focus-visible:shadow-pop-sm focus-visible:outline-none"
                    />
                    <div className="flex gap-2">
                      <button type="submit" disabled={saving || !draftUrl.trim()} className="btn-pop flex-1 bg-pop-pink px-4 py-2 text-sm sm:flex-none">
                        {saving && <Loader2 size={15} strokeWidth={2.6} className="animate-spin" />}
                        Save
                      </button>
                      <button type="button" onClick={() => setPanel(null)} className="btn-pop flex-1 bg-white px-4 py-2 text-sm sm:flex-none">
                        Cancel
                      </button>
                    </div>
                  </div>
                  {editError && (
                    <p role="alert" className="mt-2 inline-block rounded-lg border-2 border-ink bg-pop-red px-2.5 py-1 text-xs font-semibold">
                      {editError}
                    </p>
                  )}
                </form>
              ) : (
                <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-between sm:text-left">
                  <div>
                    <p className="text-base font-extrabold">Change where this link points</p>
                    <p className="mt-0.5 text-sm font-medium text-muted">
                      Fix a typo or swap the destination without reprinting your QR code. Available on Pro.
                    </p>
                  </div>
                  <Link href="/pricing" className="btn-pop shrink-0 bg-pop-yellow px-4 py-2 text-sm">
                    See Pro
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
        {panel === 'stats' && (
          <motion.div
            key="stats"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 border-t-2 border-dashed border-ink pt-4">
              <LinkStats linkId={link.id} allTimeClicks={link.clicks} canView={canViewStats} />
            </div>
          </motion.div>
        )}
        {panel === 'qr' && (
          <motion.div
            key="qr"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 flex flex-col items-center gap-4 border-t-2 border-dashed border-ink pt-4 sm:flex-row">
              <div className="rounded-xl border-2 border-ink bg-white p-2">
                <QRCodeCanvas id={qrId} value={displayUrl} size={112} level="H" />
              </div>
              <div className="min-w-0 text-center sm:text-left">
                <p className="text-base font-extrabold">Your QR code is ready</p>
                <p className="mt-0.5 truncate font-mono text-xs text-muted">{displayUrl}</p>
                <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                  <button type="button" onClick={copyQrImage} className="btn-pop bg-pop-green px-3 py-1.5 text-sm">
                    {qrCopied ? <Check size={15} strokeWidth={2.6} /> : <Copy size={15} strokeWidth={2.6} />}
                    {qrCopied ? 'Copied!' : 'Copy image'}
                  </button>
                  <button type="button" onClick={downloadQr} className="btn-pop bg-white px-3 py-1.5 text-sm">
                    <Download size={15} strokeWidth={2.6} />
                    Download PNG
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default LinkCard;
