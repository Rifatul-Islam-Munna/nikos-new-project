"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "@/components/admin/LogoutButton";

type Props = {
  sidebarOpen: boolean;
  setSidebarOpen: (value: boolean) => void;
};

const navigation = [
  {
    section: "Overview",
    items: [{ label: "Dashboard", href: "/admin" }],
  },
  {
    section: "Content",
    items: [
      { label: "Pages", href: "/admin/pages" },
      { label: "Portfolio", href: "/admin/portfolio" },
      { label: "Stories", href: "/admin/stories" },
      { label: "Films", href: "/admin/films" },
      { label: "Blog / Journal", href: "/admin/blog" },
      { label: "FAQ", href: "/admin/faq" },
      { label: "Testimonials", href: "/admin/testimonials" },
      { label: "Awards", href: "/admin/awards" },
    ],
  },
  {
    section: "Communication",
    items: [
      { label: "Contact Inquiries", href: "/admin/inquiries" },
      { label: "Direct Chat", href: "/admin/chat" },
    ],
  },
  {
    section: "Management",
    items: [
      { label: "Media Library", href: "/admin/media" },
      { label: "Visitors / Analytics", href: "/admin/analytics" },
    ],
  },
  {
    section: "Settings",
    items: [
      { label: "Site Settings", href: "/admin/settings/site" },
      { label: "SEO Settings", href: "/admin/settings/seo" },
      { label: "Storage Settings", href: "/admin/settings/storage" },
      { label: "Email Settings", href: "/admin/settings/email" },
      { label: "Integrations", href: "/admin/settings/integrations" },
    ],
  },
];

export default function AdminSidebar({
  sidebarOpen,
  setSidebarOpen,
}: Props) {
  const pathname = usePathname();

  return (
    <>
      {sidebarOpen && (
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[280px] bg-[#1d1d1b] text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="border-b border-white/10 px-6 py-6">
            <Link href="/admin">
              <div className="text-[28px] font-semibold tracking-[-0.04em]">
                NA
              </div>

              <div className="mt-1 text-[11px] uppercase tracking-[0.22em] text-white/50">
                Admin Panel
              </div>
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-5">
            {navigation.map((group) => (
              <div key={group.section} className="mb-7">
                <p className="mb-2 px-3 text-[10px] uppercase tracking-[0.18em] text-white/35">
                  {group.section}
                </p>

                <div className="space-y-1">
                  {group.items.map((item) => {
                    const active =
                      item.href === "/admin"
                        ? pathname === "/admin"
                        : pathname.startsWith(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        style={active ? { color: "#1d1d1b" } : undefined}
                        onClick={() => setSidebarOpen(false)}
                        className={`block px-3 py-2.5 text-[13px] transition ${
                          active
                            ? "bg-white text-[#1d1d1b]"
                            : "text-white/70 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 px-5 py-5">
            <div className="mb-4">
              <p className="text-[11px] text-white/45">
                Nikos Arvanitidis Photography
              </p>

              <p className="mt-1 text-[10px] text-white/30">
                Admin CMS
              </p>
            </div>

            <LogoutButton />
          </div>
        </div>
      </aside>
    </>
  );
}
