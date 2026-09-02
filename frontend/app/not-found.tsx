import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-5 py-10">
      <div className="glass-deep fade-up w-full max-w-lg rounded-2xl p-6 text-center sm:p-8">
        <div
          className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-xl"
          aria-hidden="true"
        >
          🔎
        </div>
        <p className="font-mono2 text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
          404 · Not found
        </p>
        <h1 className="font-display mt-2 text-2xl font-bold text-slate-100">
          This provision isn&apos;t in the corpus.
        </h1>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-slate-400 text-wrap-pretty">
          The page you requested does not exist. Head back and ask the Sahayak instead.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-300 px-5 py-2 text-xs font-bold text-emerald-950 shadow-[0_4px_24px_rgba(110,231,183,0.25)] transition-[transform,box-shadow] duration-200 hover:shadow-[0_4px_32px_rgba(110,231,183,0.4)] active:scale-95"
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M7 3 2.5 8 7 13M2.5 8H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to IP-SAKTI Sahayak
        </Link>
      </div>
    </main>
  );
}
