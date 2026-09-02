"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-5 py-10">
      <div className="glass-deep fade-up w-full max-w-lg rounded-2xl p-6 text-center sm:p-8" role="alert">
        <div
          className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl border border-rose-300/25 bg-rose-300/10 text-xl"
          aria-hidden="true"
        >
          ⚠️
        </div>
        <h1 className="font-display text-2xl font-bold text-slate-100">Something went wrong while consulting the provisions.</h1>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-slate-400 text-wrap-pretty">
          An unexpected error interrupted the session. Try again — if it persists, verify the backend is reachable.
        </p>

        <button
          onClick={reset}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-300 px-5 py-2 text-xs font-bold text-emerald-950 shadow-[0_4px_24px_rgba(110,231,183,0.25)] transition-[transform,box-shadow] duration-200 hover:shadow-[0_4px_32px_rgba(110,231,183,0.4)] active:scale-95"
        >
          Try again
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M13.5 8a5.5 5.5 0 1 1-1.65-3.9M13.5 2v3h-3"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <details className="mt-5 text-left">
          <summary className="cursor-pointer select-none text-[11px] font-medium text-slate-500 transition-colors duration-200 hover:text-slate-300">
            Technical details
          </summary>
          <pre className="font-mono2 mt-2 overflow-x-auto rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-[11px] leading-relaxed text-slate-400">
            {error.digest ? `digest: ${error.digest}\n\n` : ""}
            {error.message}
          </pre>
        </details>
      </div>
    </main>
  );
}
