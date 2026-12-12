import React from 'react';

export default function Logo({ light = false, showTagline = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-brand shadow-soft">
        <svg
          viewBox="0 0 64 64"
          className="h-6 w-6"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M17 20L32 47L47 20H39.2L32 33.4L24.8 20H17Z"
            fill="#FAF7F0"
          />
          <circle cx="32" cy="14.5" r="4" fill="#5EEAD4" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display text-xl font-extrabold tracking-tight ${
            light ? 'text-cream-50' : 'text-forest-950'
          }`}
        >
          VOLUNTRA
        </span>
        {showTagline && (
          <span
            className={`text-[11px] font-medium tracking-wide mt-0.5 ${
              light ? 'text-teal-200' : 'text-forest-600'
            }`}
          >
            Small Acts. Big Impact.
          </span>
        )}
      </div>
    </div>
  );
}
