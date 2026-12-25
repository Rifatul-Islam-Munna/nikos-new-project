import prisma from "@/lib/prisma";
import Link from "next/link";



export default async function AdminFilmsPage({searchParams}:{searchParams:Promise<{q?:string;category?:string;source?:string;status?:string}>}) {
 const filters=await searchParams;
 const [records,categories,all]=await Promise.all([prisma.film.findMany({where:{...(filters.q?{title:{contains:filters.q,mode:"insensitive"}}:{}),...(filters.category?{categoryId:filters.category}:{}),...(["UPLOAD","YOUTUBE","VIMEO"].includes(filters.source??"")?{videoSource:filters.source as "UPLOAD"|"YOUTUBE"|"VIMEO"}:{}),...(["PUBLISHED","DRAFT","ARCHIVED"].includes(filters.status??"")?{status:filters.status as "PUBLISHED"|"DRAFT"|"ARCHIVED"}:{})},include:{category:true},orderBy:{sortOrder:"asc"}}),prisma.filmCategory.findMany({orderBy:{sortOrder:"asc"}}),prisma.film.findMany({select:{status:true,featured:true}})]);
 const films=records.map(film=>({...film,cover:film.coverImageUrl||"/images/films/film-1.jpg",category:film.category?.name??"Uncategorized",source:film.videoSource,updatedAt:film.updatedAt.toLocaleDateString("en-GB")}));
  return (
    <div className="pb-20">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
            Content
          </p>

          <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            Films
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
            Manage wedding films, categories, video sources, cover images and
            SEO settings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/films/categories"
            className="border border-black/10 bg-white px-4 py-2.5 text-[11px] font-medium text-[#1d1d1b]"
          >
            Manage Categories
          </Link>

          <Link
            href="/admin/films/new"
            className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white"
          >
            + Add Film
          </Link>
        </div>
      </div>

      {/* STATS */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Films" value={String(all.length)} />
        <StatCard label="Published" value={String(all.filter(f=>f.status==="PUBLISHED").length)} />
        <StatCard label="Featured" value={String(all.filter(f=>f.featured).length)} />
        <StatCard label="Categories" value={String(categories.length)} />
      </div>

      {/* FILTERS */}
      <form action="/admin/films" className="mb-5 border border-black/5 bg-white p-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_180px_180px_180px]">
          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Search
            </label>

            <input
              type="text"
              aria-label="Search Films" name="q" defaultValue={filters.q} placeholder="Search film..."
              className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
            />
          </div>

          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Category
            </label>

            <select aria-label="Category" name="category" defaultValue={filters.category??""} className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"><option value="">All Categories</option>{categories.map(category=><option key={category.id} value={category.id}>{category.name}</option>)}</select>
          </div>

          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Video Source
            </label>

            <select aria-label="Video Source" name="source" defaultValue={filters.source??""} className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"><option value="">All Sources</option><option value="UPLOAD">Upload</option><option value="YOUTUBE">YouTube</option><option value="VIMEO">Vimeo</option></select>
          </div>

          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Status
            </label>

            <select aria-label="Status" name="status" defaultValue={filters.status??""} className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"><option value="">All Status</option><option value="PUBLISHED">Published</option><option value="DRAFT">Draft</option><option value="ARCHIVED">Archived</option></select>
          </div>
        </div>
      <button type="submit" className="mt-3 border border-black/10 px-4 py-2 text-[11px]">Apply Filters</button></form>

      {/* FILM TABLE */}
      <div className="overflow-hidden border border-black/5 bg-white">
        <div className="hidden grid-cols-[100px_1.4fr_1fr_110px_100px_110px_120px] gap-4 border-b border-black/5 bg-[#f8f6f3] px-5 py-3 xl:grid">
          <Head>Cover</Head>
          <Head>Film</Head>
          <Head>Category</Head>
          <Head>Source</Head>
          <Head>Featured</Head>
          <Head>Status</Head>
          <Head align="right">Action</Head>
        </div>

        {films.map((film) => (
          <div
            key={film.id}
            className="grid gap-4 border-b border-black/5 p-5 last:border-b-0 xl:grid-cols-[100px_1.4fr_1fr_110px_100px_110px_120px] xl:items-center"
          >
            <div>
              <div className="h-[72px] w-[90px] overflow-hidden bg-[#eeeae5]">
                <img
                  src={film.cover}
                  alt={film.coverAlt||film.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div>
              <p className="text-[13px] font-medium text-[#1d1d1b]">
                {film.title}
              </p>

              <p className="mt-1 text-[10px] text-black/45">
                {film.subtitle}
              </p>

              <p className="mt-1 text-[10px] text-black/30">
                /films/{film.slug}
              </p>

              <p className="mt-1 text-[9px] text-black/25">
                Updated {film.updatedAt}
              </p>
            </div>

            <div>
              <span className="text-[11px] text-black/55">
                {film.category}
              </span>
            </div>

            <div>
              <span className="border border-black/5 bg-[#f3f0ec] px-2 py-1 text-[9px] text-black/55">
                {film.source}
              </span>
            </div>

            <div>
              <span
                className={`inline-flex px-2 py-1 text-[9px] ${
                  film.featured
                    ? "bg-[#1d1d1b] text-white"
                    : "bg-[#f3f0ec] text-black/45"
                }`}
              >
                {film.featured ? "Featured" : "Normal"}
              </span>
            </div>

            <div>
              <span className="inline-flex border border-black/5 bg-[#f3f0ec] px-2 py-1 text-[9px] text-black/55">
                {film.status}
              </span>
            </div>

            <div className="flex flex-wrap justify-start gap-2 xl:justify-end">
              <Link
                href={`/films/${film.slug}`}
                target="_blank"
                className="border border-black/10 bg-white px-3 py-2 text-[10px]"
              >
                View
              </Link>

              <Link
                href={`/admin/films/${film.id}/edit`}
                className="bg-[#1d1d1b] px-3 py-2 text-[10px] text-white"
              >
                Edit
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* INFO */}
      <div className="mt-5 border border-black/5 bg-[#eee8e1] p-5">
        <p className="text-[11px] font-medium text-[#1d1d1b]">
          Film Video Sources
        </p>

        <p className="mt-2 max-w-3xl text-[11px] leading-5 text-black/45">
          Each Film uses an existing direct video URL or a supported YouTube /
          Vimeo URL. Cover images use the existing local image uploader.
        </p>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="border border-black/5 bg-white p-5">
      <p className="text-[10px] uppercase tracking-[0.14em] text-black/35">
        {label}
      </p>

      <p className="mt-3 text-[26px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
        {value}
      </p>
    </div>
  );
}

function Head({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <div
      className={`text-[10px] font-medium uppercase tracking-[0.14em] text-black/35 ${
        align === "right" ? "text-right" : ""
      }`}
    >
      {children}
    </div>
  );
}