import Link from "next/link";

type PageItem = {
  title: string;
  slug: string;
  route: string;
  editRoute: string;
  description: string;
  sections: number;
  status: "Published" | "Draft";
  type: string;
};

const pages: PageItem[] = [
  {
    title: "Home",
    slug: "/",
    route: "/",
    editRoute: "/admin/pages/home",
    description:
      "Hero, Love Story, Films, Greece, Portfolio, Testimonials, Awards, CTA and SEO.",
    sections: 10,
    status: "Published",
    type: "Main Page",
  },
  {
    title: "About",
    slug: "/about",
    route: "/about",
    editRoute: "/admin/pages/about",
    description:
      "Biography, philosophy, editorial images, quote, values, destinations, CTA and SEO.",
    sections: 8,
    status: "Published",
    type: "Main Page",
  },
  {
    title: "Portfolio",
    slug: "/portfolio",
    route: "/portfolio",
    editRoute: "/admin/pages/portfolio",
    description:
      "Portfolio landing content, category presentation, destination copy, CTA and SEO.",
    sections: 7,
    status: "Published",
    type: "Collection Page",
  },
  {
    title: "Stories",
    slug: "/stories",
    route: "/stories",
    editRoute: "/admin/pages/stories",
    description:
      "Stories landing content, category filters, display settings, destination content, CTA and SEO.",
    sections: 8,
    status: "Published",
    type: "Collection Page",
  },
  {
    title: "Films",
    slug: "/films",
    route: "/films",
    editRoute: "/admin/pages/films",
    description:
      "Films landing content, categories, preview behaviour, cinematic copy, CTA and SEO.",
    sections: 9,
    status: "Published",
    type: "Collection Page",
  },
  {
    title: "Blog / Journal",
    slug: "/blog",
    route: "/blog",
    editRoute: "/admin/pages/blog",
    description:
      "Journal landing content, featured article, filters, newsletter, CTA and SEO.",
    sections: 9,
    status: "Published",
    type: "Collection Page",
  },
  {
    title: "FAQ",
    slug: "/faq",
    route: "/faq",
    editRoute: "/admin/pages/faq",
    description:
      "FAQ page intro, filters, search, accordion behaviour, contact CTA and SEO.",
    sections: 8,
    status: "Published",
    type: "Content Page",
  },
  {
    title: "Contact",
    slug: "/contact",
    route: "/contact",
    editRoute: "/admin/pages/contact",
    description:
      "Contact content, form settings, event types, map, WhatsApp, social links and SEO.",
    sections: 10,
    status: "Published",
    type: "Main Page",
  },
  {
    title: "Privacy Policy",
    slug: "/privacy-policy",
    route: "/privacy-policy",
    editRoute: "/admin/pages/privacy-policy",
    description:
      "Privacy sections, data handling, cookies, third-party services, legal contact and SEO.",
    sections: 13,
    status: "Published",
    type: "Legal Page",
  },
  {
    title: "Terms & Conditions",
    slug: "/terms",
    route: "/terms",
    editRoute: "/admin/pages/terms",
    description:
      "Website terms, services, bookings, payment, copyright, liability, governing law and SEO.",
    sections: 20,
    status: "Published",
    type: "Legal Page",
  },
];

export default function PagesAdminPage() {
  const publishedCount = pages.filter(
    (page) => page.status === "Published"
  ).length;

  const draftCount = pages.filter(
    (page) => page.status === "Draft"
  ).length;

  const totalSections = pages.reduce(
    (total, page) => total + page.sections,
    0
  );

  return (
    <div className="pb-20">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
            Content
          </p>

          <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            Pages
          </h1>

          <p className="mt-2 max-w-3xl text-[13px] leading-6 text-black/45">
            Manage all static and collection landing pages from one place.
            Individual Portfolio, Stories, Films and Blog items remain managed
            in their dedicated modules.
          </p>
        </div>

        <div className="border border-black/5 bg-[#eee8e1] px-4 py-3">
          <p className="text-[9px] uppercase tracking-[0.14em] text-black/30">
            CMS Status
          </p>

          <p className="mt-1 text-[11px] font-medium text-[#1d1d1b]">
            UI Complete — Backend Pending
          </p>
        </div>
      </div>

      {/* STATS */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Pages"
          value={String(pages.length)}
        />

        <StatCard
          label="Published"
          value={String(publishedCount)}
        />

        <StatCard
          label="Draft"
          value={String(draftCount)}
        />

        <StatCard
          label="Editable Sections"
          value={String(totalSections)}
        />
      </div>

      {/* INFO */}
      <div className="mb-6 border border-black/5 bg-[#eee8e1] p-5">
        <p className="text-[11px] font-medium text-[#1d1d1b]">
          Structured Page Editing
        </p>

        <p className="mt-2 max-w-4xl text-[10px] leading-5 text-black/45">
          These editors are intentionally structured instead of using a generic
          page builder. Admin will be able to change content, images, buttons,
          visibility, ordering and SEO while the current frontend layout stays
          protected.
        </p>
      </div>

      {/* TABLE */}
      <section className="overflow-hidden border border-black/5 bg-white">
        <div className="border-b border-black/5 px-5 py-5">
          <h2 className="text-[18px] font-medium text-[#1d1d1b]">
            Website Pages
          </h2>

          <p className="mt-1 text-[10px] leading-5 text-black/35">
            All currently planned public page editors.
          </p>
        </div>

        {/* DESKTOP HEADER */}
        <div className="hidden grid-cols-[1.4fr_1fr_110px_110px_220px] gap-4 border-b border-black/5 bg-[#f8f6f3] px-5 py-3 lg:grid">
          <TableHead>Page</TableHead>
          <TableHead>Type / Route</TableHead>
          <TableHead>Sections</TableHead>
          <TableHead>Status</TableHead>
          <TableHead align="right">Actions</TableHead>
        </div>

        <div className="divide-y divide-black/5">
          {pages.map((page) => (
            <div
              key={page.slug}
              className="grid gap-4 px-5 py-5 lg:grid-cols-[1.4fr_1fr_110px_110px_220px] lg:items-center"
            >
              {/* PAGE */}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[13px] font-medium text-[#1d1d1b]">
                    {page.title}
                  </h3>

                  {page.title === "Home" && (
                    <span className="bg-[#eee8e1] px-2 py-1 text-[8px] uppercase tracking-[0.1em] text-black/45">
                      Homepage
                    </span>
                  )}
                </div>

                <p className="mt-2 max-w-xl text-[10px] leading-5 text-black/40">
                  {page.description}
                </p>
              </div>

              {/* TYPE */}
              <div>
                <p className="text-[10px] font-medium text-[#1d1d1b]">
                  {page.type}
                </p>

                <p className="mt-1 font-mono text-[9px] text-black/30">
                  {page.slug}
                </p>
              </div>

              {/* SECTIONS */}
              <div>
                <span className="lg:hidden text-[9px] uppercase tracking-[0.12em] text-black/30">
                  Sections
                </span>

                <p className="mt-1 text-[11px] text-black/55 lg:mt-0">
                  {page.sections}
                </p>
              </div>

              {/* STATUS */}
              <div>
                <StatusBadge status={page.status} />
              </div>

              {/* ACTIONS */}
              <div className="flex flex-wrap gap-2 lg:justify-end">
                <Link
                  href={page.editRoute}
                  className="bg-[#1d1d1b] px-4 py-2.5 text-[10px] font-medium text-white transition-opacity hover:opacity-80"
                >
                  Edit Page
                </Link>

                <Link
                  href={page.route}
                  target="_blank"
                  className="border border-black/10 bg-white px-4 py-2.5 text-[10px] transition-colors hover:bg-[#f8f6f3]"
                >
                  View
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* DYNAMIC MODULES */}
      <section className="mt-6 border border-black/5 bg-white">
        <div className="border-b border-black/5 px-5 py-5">
          <h2 className="text-[18px] font-medium text-[#1d1d1b]">
            Dynamic Content Modules
          </h2>

          <p className="mt-1 text-[10px] leading-5 text-black/35">
            These modules manage records displayed inside the collection pages.
          </p>
        </div>

        <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-4">
          <ModuleCard
            title="Portfolio"
            description="Items, categories and masonry galleries."
            href="/admin/portfolio"
          />

          <ModuleCard
            title="Stories"
            description="Wedding stories, categories and galleries."
            href="/admin/stories"
          />

          <ModuleCard
            title="Films"
            description="Films, categories, covers and video sources."
            href="/admin/films"
          />

          <ModuleCard
            title="Blog / Journal"
            description="Articles, categories, tags and publishing."
            href="/admin/blog"
          />

          <ModuleCard
            title="FAQ Questions"
            description="Questions, answers, categories and ordering."
            href="/admin/faq"
          />

          <ModuleCard
            title="Testimonials"
            description="Client testimonials and homepage display."
            href="/admin/testimonials"
          />

          <ModuleCard
            title="Awards"
            description="Award logos, links and homepage ordering."
            href="/admin/awards"
          />

          <ModuleCard
            title="Media Library"
            description="Reusable website images and videos."
            href="/admin/media"
          />
        </div>
      </section>

      {/* BACKEND NOTE */}
      <div className="mt-6 border border-black/5 bg-[#f8f6f3] p-5">
        <p className="text-[11px] font-medium text-[#1d1d1b]">
          Next Backend Phase
        </p>

        <p className="mt-2 max-w-4xl text-[10px] leading-5 text-black/40">
          The next phase will connect these editors to Prisma + PostgreSQL. The
          current frontend content and image paths should first be seeded into
          the database so the live website stays visually identical before any
          admin changes are made.
        </p>
      </div>
    </div>
  );
}

/* =========================
   COMPONENTS
========================= */

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="border border-black/5 bg-white p-5">
      <p className="text-[9px] uppercase tracking-[0.14em] text-black/30">
        {label}
      </p>

      <p className="mt-3 text-[26px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
        {value}
      </p>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: "Published" | "Draft";
}) {
  if (status === "Published") {
    return (
      <span className="inline-flex bg-emerald-50 px-2.5 py-1.5 text-[9px] font-medium text-emerald-700">
        Published
      </span>
    );
  }

  return (
    <span className="inline-flex bg-[#eee8e1] px-2.5 py-1.5 text-[9px] font-medium text-black/50">
      Draft
    </span>
  );
}

function ModuleCard({
  title,
  description,
  href,
}: {
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group border border-black/5 bg-[#f8f6f3] p-4 transition-colors hover:bg-[#eee8e1]"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium text-[#1d1d1b]">
            {title}
          </p>

          <p className="mt-2 text-[9px] leading-4 text-black/40">
            {description}
          </p>
        </div>

        <span className="text-[14px] text-black/30 transition-transform group-hover:translate-x-1">
          →
        </span>
      </div>
    </Link>
  );
}

function TableHead({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <div
      className={`text-[9px] font-medium uppercase tracking-[0.14em] text-black/30 ${
        align === "right" ? "text-right" : ""
      }`}
    >
      {children}
    </div>
  );
}