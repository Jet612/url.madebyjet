import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-20 border-t-2 border-ink">
      <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-3 px-4 py-7 text-sm sm:flex-row sm:px-6">
        <p className="text-center sm:text-left">
          <Link
            href="https://madebyjet.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="font-extrabold decoration-pop-pink decoration-[3px] underline-offset-4 hover:underline"
          >
            Made by Jet
          </Link>
          <span className="font-semibold text-muted"> · &copy; {new Date().getFullYear()} Jackson Tavares. All rights reserved.</span>
        </p>
        <div className="flex items-center gap-4 font-bold text-muted">
          <Link href="/terms" className="transition-colors hover:text-ink">Terms</Link>
          <span aria-hidden="true">·</span>
          <Link href="/privacy" className="transition-colors hover:text-ink">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
