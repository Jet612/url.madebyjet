import React, { useState } from 'react';
import { ShortenedLink } from '../types';
import { Copy, ExternalLink, Trash2, Check, QrCode, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeCanvas } from 'qrcode.react';

interface LinkCardProps {
  link: ShortenedLink;
  onDelete: (id: string) => void;
  onVisit: (id: string) => void;
}

const CHIP_COLORS = ['bg-pop-yellow', 'bg-pop-blue', 'bg-pop-green', 'bg-pop-pink'];

// Stable color per link so chips don't reshuffle when the list changes
function chipColor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return CHIP_COLORS[hash % CHIP_COLORS.length];
}

const ICON = { size: 16, strokeWidth: 2.4, 'aria-hidden': true } as const;

const LinkCard: React.FC<LinkCardProps> = ({ link, onDelete, onVisit }) => {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [qrCopied, setQrCopied] = useState(false);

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

  const handleVisit = () => {
    onVisit(link.id);
    window.open(link.originalUrl, '_blank');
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
          <div className="min-w-[68px] rounded-xl border-2 border-ink bg-cream px-3 py-1 text-center">
            <p className="text-lg font-extrabold leading-tight tabular-nums sm:text-xl">{link.clicks.toLocaleString()}</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">clicks</p>
          </div>

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setShowQr(!showQr)}
              className={`icon-btn ${showQr ? 'bg-pop-yellow shadow-pop-sm' : 'hover:bg-pop-yellow'}`}
              aria-label="Show QR code"
              aria-expanded={showQr}
              title="QR code"
            >
              <QrCode {...ICON} />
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
              aria-label="Open original URL"
              title="Open original URL"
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

      <AnimatePresence initial={false}>
        {showQr && (
          <motion.div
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
