import React from 'react';
import { Link2 } from 'lucide-react';

export default function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`group flex items-center gap-2.5 text-xl font-extrabold tracking-tight sm:text-[22px] ${className}`}>
      <span className="grid h-9 w-9 -rotate-6 place-items-center rounded-[10px] border-2 border-ink bg-pop-pink shadow-pop-sm transition-transform duration-200 group-hover:rotate-0">
        <Link2 size={18} strokeWidth={2.75} aria-hidden="true" />
      </span>
      JetShort
    </span>
  );
}
