'use client';

import React from 'react';
import Link from 'next/link';
import { useUser, UserButton } from '@clerk/nextjs';
import Logo from './Logo';

interface HeaderProps {
  variant?: 'default' | 'simple' | 'disabled';
  showPricing?: boolean;
  sticky?: boolean;
}

export default function Header({ variant = 'default', showPricing = false, sticky = false }: HeaderProps) {
  const { isSignedIn, isLoaded } = useUser();
  const disabled = variant === 'disabled';

  return (
    <header className={sticky ? 'sticky top-0 z-50 border-b-2 border-ink bg-cream/90 backdrop-blur' : ''}>
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6 sm:py-5">
        <Link
          href="/"
          aria-label="JetShort home"
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : undefined}
          className={`rounded-xl ${disabled ? 'pointer-events-none opacity-50' : ''}`}
        >
          <Logo />
        </Link>

        <nav className="flex items-center gap-3">
          {variant === 'default' && (
            <>
              {showPricing && (
                <Link
                  href="/pricing"
                  className="rounded-full border-2 border-ink bg-white px-4 py-1.5 text-sm font-bold transition-colors hover:bg-pop-yellow"
                >
                  Pricing
                </Link>
              )}
              {isLoaded && (
                isSignedIn ? (
                  <UserButton />
                ) : !showPricing ? (
                  <>
                    <Link
                      href="/sign-in"
                      className="px-2 text-sm font-bold underline-offset-4 hover:underline"
                    >
                      Sign in
                    </Link>
                    <Link href="/sign-up" className="btn-pop bg-pop-pink px-4 py-2 text-sm">
                      Get started
                    </Link>
                  </>
                ) : null
              )}
            </>
          )}
          {variant === 'simple' && isLoaded && isSignedIn && <UserButton />}
        </nav>
      </div>
    </header>
  );
}
