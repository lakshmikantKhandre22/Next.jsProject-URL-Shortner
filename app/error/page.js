'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Ghost, CalendarDays, ServerCrash } from 'lucide-react';

function ErrorContent() {
  const searchParams = useSearchParams();
  const type = searchParams.get('type') || 'notfound';
  const code = searchParams.get('code') || '';

  return (
    <div className="flex-grow flex flex-col justify-center items-center py-16 px-4 text-center relative overflow-hidden">
      {/* Emerald/Green glow backing */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="w-full max-w-md bg-zinc-900/80 backdrop-blur-xl border border-zinc-800/50 rounded-2xl p-8 shadow-2xl relative animate-in zoom-in-95 duration-300">
        {type === 'notfound' && (
          <>
            <div className="w-16 h-16 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Ghost size={32} />
            </div>
            <h1 className="text-2xl font-black text-zinc-50">Link Not Found</h1>
            <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
              We couldn&apos;t find a shortened link matching the code <span className="font-semibold text-rose-500 select-all">/{code}</span>. 
              Double check the URL spelling or make sure the creator didn&apos;t delete it.
            </p>
          </>
        )}

        {type === 'expired' && (
          <>
            <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <CalendarDays size={32} />
            </div>
            <h1 className="text-2xl font-black text-zinc-50">Link Expired</h1>
            <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
              The shortened link <span className="font-semibold text-amber-500">/{code}</span> has reached its designated expiration date and is no longer active.
            </p>
          </>
        )}

        {type === 'servererror' && (
          <>
            <div className="w-16 h-16 bg-zinc-500/10 text-zinc-550 rounded-full flex items-center justify-center mx-auto mb-6">
              <ServerCrash size={32} />
            </div>
            <h1 className="text-2xl font-black text-zinc-50">Server Error</h1>
            <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
              An unexpected error occurred while resolving this short URL redirect. Please try again in a few moments.
            </p>
          </>
        )}

        <div className="mt-8 pt-6 border-t border-zinc-800 flex flex-col gap-2.5">
          <Link
            href="/"
            className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
          >
            <ArrowLeft size={16} />
            Go to Shortener
          </Link>
          <Link
            href="/dashboard"
            className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold rounded-xl text-sm transition-colors cursor-pointer"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ErrorPage() {
  return (
    <Suspense fallback={
      <div className="flex-grow flex items-center justify-center text-sm text-zinc-500">
        Loading error information...
      </div>
    }>
      <ErrorContent />
    </Suspense>
  );
}
