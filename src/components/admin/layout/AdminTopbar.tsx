"use client";

type Props = {
  sidebarOpen: boolean;
  setSidebarOpen: (value: boolean) => void;
};

export default function AdminTopbar({
  sidebarOpen,
  setSidebarOpen,
}: Props) {
  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-[#f3f0ec]/95 backdrop-blur">
      <div className="flex h-[72px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="flex h-10 w-10 items-center justify-center border border-black/10 bg-white lg:hidden"
            aria-label="Toggle admin sidebar"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 fill-none stroke-current stroke-[1.7]"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>

          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-black/35">
              Administration
            </p>

            <h2 className="mt-1 text-[16px] font-medium text-[#1d1d1b]">
              Nikos Photography
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="hidden border border-black/10 bg-white px-4 py-2 text-[12px] font-medium text-[#1d1d1b] transition hover:bg-[#1d1d1b] hover:text-white sm:inline-flex"
          >
            View Website
          </a>

          <button
            type="button"
            className="relative flex h-10 w-10 items-center justify-center border border-black/10 bg-white"
            aria-label="Notifications"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-[18px] w-[18px] fill-none stroke-current stroke-[1.7]"
            >
              <path d="M18 8a6 6 0 10-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
              <path d="M10 21h4" />
            </svg>

            <span className="absolute right-[7px] top-[7px] h-[6px] w-[6px] rounded-full bg-[#b49a83]" />
          </button>

          <div className="flex items-center gap-3 border-l border-black/10 pl-3">
            <div className="flex h-10 w-10 items-center justify-center bg-[#1d1d1b] text-[12px] font-medium text-white">
              NA
            </div>

            <div className="hidden sm:block">
              <p className="text-[12px] font-medium text-[#1d1d1b]">
                Administrator
              </p>

              <p className="mt-0.5 text-[10px] text-black/40">
                Super Admin
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}