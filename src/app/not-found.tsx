import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[72vh] items-center bg-[var(--background)]">
      <div className="container-main py-[80px] text-center">
        <p className="text-[8px] font-medium uppercase tracking-[0.3em] text-[var(--accent)]">
          Page Not Found
        </p>

        <h1 className="mt-4 font-[var(--font-serif)] text-[clamp(90px,14vw,190px)] font-normal leading-[0.8] tracking-[-0.05em] text-[var(--text)]">
          404
        </h1>

        <h2 className="mt-8 font-[var(--font-serif)] text-[clamp(34px,4vw,56px)] font-normal leading-[1]">
          This Story
          <br />
          Couldn&apos;t Be Found.
        </h2>

        <div className="mx-auto mt-6 h-px w-9 bg-[var(--accent)]" />

        <p className="mx-auto mt-6 max-w-[520px] font-[var(--font-serif)] text-[16px] leading-[1.65] text-[var(--text-muted)]">
          The page may have moved, changed its address, or no longer exists.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[42px] items-center border border-[var(--text)] px-6 text-[8px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 hover:bg-[var(--text)] hover:text-[var(--background)]"
          >
            Back Home
            <span className="ml-4">→</span>
          </Link>

          <Link
            href="/portfolio"
            className="inline-flex min-h-[42px] items-center border border-[var(--border)] px-6 text-[8px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 hover:border-[var(--text)]"
          >
            View Portfolio
          </Link>
        </div>
      </div>
    </main>
  );
}