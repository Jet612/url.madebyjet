import React from 'react';
import Link from 'next/link';
import Logo from './Logo';

/** Centered layout with playful background shapes for the sign-in / sign-up pages. */
export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center gap-8 overflow-hidden px-4 py-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
        <div className="absolute left-[8%] top-[14%] h-24 w-24 rotate-12 rounded-full border-2 border-ink bg-pop-yellow shadow-pop" />
        <div className="absolute bottom-[12%] right-[9%] h-28 w-28 -rotate-12 rounded-3xl border-2 border-ink bg-pop-blue shadow-pop" />
        <div className="absolute right-[12%] top-[18%] rotate-6 rounded-full border-2 border-ink bg-pop-green px-5 py-3 font-extrabold shadow-pop-sm">
          + free QR codes
        </div>
        <div className="absolute bottom-[18%] left-[11%] h-16 w-16 -rotate-6 rounded-2xl border-2 border-ink bg-pop-pink shadow-pop-sm" />
      </div>

      <Link href="/" aria-label="JetShort home" className="relative rounded-xl">
        <Logo />
      </Link>

      <div className="relative">{children}</div>
    </div>
  );
}
