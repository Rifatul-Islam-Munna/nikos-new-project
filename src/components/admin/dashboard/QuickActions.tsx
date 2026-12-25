import Link from "next/link";

const actions = [
  {
    label: "Add Portfolio",
    href: "/admin/portfolio/new",
  },
  {
    label: "Add Story",
    href: "/admin/stories/new",
  },
  {
    label: "Add Film",
    href: "/admin/films/new",
  },
  {
    label: "Write Blog",
    href: "/admin/blog/new",
  },
  {
    label: "Media Library",
    href: "/admin/media",
  },
];

export default function QuickActions() {
  return (
    <div className="border border-black/5 bg-white p-5">
      <div className="mb-5">
        <p className="text-[11px] uppercase tracking-[0.16em] text-black/40">
          Shortcuts
        </p>

        <h3 className="mt-1 text-[18px] font-medium text-[#1d1d1b]">
          Quick Actions
        </h3>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="flex items-center justify-between border border-black/5 px-4 py-3 text-[12px] text-[#1d1d1b] transition hover:bg-[#1d1d1b] hover:text-white"
          >
            <span>{action.label}</span>
            <span>→</span>
          </Link>
        ))}
      </div>
    </div>
  );
}