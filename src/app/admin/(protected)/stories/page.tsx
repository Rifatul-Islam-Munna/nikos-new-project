import prisma from "@/lib/prisma";
import Link from "next/link";

export default async function AdminStoryPage({ searchParams }: { searchParams: Promise<{q?:string;category?:string;status?:string}> }) {
  const filters = await searchParams;
  const [records,categories,all] = await Promise.all([
    prisma.story.findMany({where:{...(filters.q?{title:{contains:filters.q,mode:"insensitive"}}:{}),...(filters.category?{categoryId:filters.category}:{}),...(["PUBLISHED","DRAFT","ARCHIVED"].includes(filters.status??"")?{status:filters.status as "PUBLISHED"|"DRAFT"|"ARCHIVED"}:{})},include:{category:true,_count:{select:{gallery:true}}},orderBy:{sortOrder:"asc"}}),
    prisma.storyCategory.findMany({orderBy:{sortOrder:"asc"}}),
    prisma.story.findMany({select:{status:true,featured:true,_count:{select:{gallery:true}}}}),
  ]);
  const stories = records.map(item => ({...item,cover:item.coverImageUrl||"/images/stories/wedding.jpg",category:item.category?.name??"Uncategorized",galleryCount:item._count.gallery,updatedAt:item.updatedAt.toLocaleDateString("en-GB")}));
  return (
    <div className="pb-20">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
            Content
          </p>

          <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            Stories
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
            Manage story categories, cover images, gallery images, featured
            items and SEO settings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/stories/categories"
            className="border border-black/10 bg-white px-4 py-2.5 text-[11px] font-medium text-[#1d1d1b]"
          >
            Manage Categories
          </Link>

          <Link
            href="/admin/stories/new"
            className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white"
          >
            + Add Story
          </Link>
        </div>
      </div>

      {/* STATS */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Stories" value={String(all.length)} />
        <StatCard label="Published" value={String(all.filter(item=>item.status==="PUBLISHED").length)} />
        <StatCard label="Featured" value={String(all.filter(item=>item.featured).length)} />
        <StatCard label="Gallery Images" value={String(all.reduce((sum,item)=>sum+item._count.gallery,0))} />
      </div>

      {/* FILTERS */}
      <form action="/admin/stories" className="mb-5 border border-black/5 bg-white p-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_200px_180px]">
          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Search
            </label>

            <input
              type="text"
              aria-label="Search Stories" name="q" defaultValue={filters.q} placeholder="Search story..."
              className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
            />
          </div>

          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Category
            </label>

            <select aria-label="Category" name="category" defaultValue={filters.category??""} className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none">
              <option value="">All Categories</option>
              {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Status
            </label>

            <select aria-label="Status" name="status" defaultValue={filters.status??""} className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none">
              <option value="">All Status</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>
        <button type="submit" className="mt-3 border border-black/10 px-4 py-2 text-[11px]">Apply Filters</button>
      </form>

      {/* TABLE */}
      <div className="overflow-hidden border border-black/5 bg-white">
        <div className="hidden grid-cols-[90px_1.4fr_1fr_100px_100px_110px_120px] gap-4 border-b border-black/5 bg-[#f8f6f3] px-5 py-3 lg:grid">
          <TableHead>Cover</TableHead>
          <TableHead>Story</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Gallery</TableHead>
          <TableHead>Featured</TableHead>
          <TableHead>Status</TableHead>
          <TableHead align="right">Action</TableHead>
        </div>

        {stories.map((item) => (
          <div
            key={item.id}
            className="grid gap-4 border-b border-black/5 p-5 last:border-b-0 lg:grid-cols-[90px_1.4fr_1fr_100px_100px_110px_120px] lg:items-center"
          >
            {/* COVER */}
            <div>
              <div className="h-[72px] w-[72px] overflow-hidden bg-[#eeeae5]">
                <img
                  src={item.cover}
                  alt={item.coverAlt??item.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {/* TITLE */}
            <div>
              <p className="text-[13px] font-medium text-[#1d1d1b]">
                {item.title}
              </p>

              <p className="mt-1 text-[10px] text-black/35">
                /stories/{item.slug}
              </p>

              <p className="mt-1 text-[9px] text-black/25">
                Updated {item.updatedAt}
              </p>
            </div>

            {/* CATEGORY */}
            <div>
              <span className="text-[11px] text-black/55">
                {item.category}
              </span>
            </div>

            {/* GALLERY */}
            <div>
              <span className="text-[11px] text-black/55">
                {item.galleryCount} images
              </span>
            </div>

            {/* FEATURED */}
            <div>
              <span
                className={`inline-flex px-2 py-1 text-[9px] ${
                  item.featured
                    ? "bg-[#1d1d1b] text-white"
                    : "bg-[#f3f0ec] text-black/45"
                }`}
              >
                {item.featured ? "Featured" : "Normal"}
              </span>
            </div>

            {/* STATUS */}
            <div>
              <span className="inline-flex border border-black/5 bg-[#f3f0ec] px-2 py-1 text-[9px] text-black/55">
                {item.status}
              </span>
            </div>

            {/* ACTIONS */}
            <div className="flex flex-wrap justify-start gap-2 lg:justify-end">
              <Link
                href={`/stories/${item.slug}`}
                target="_blank"
                className="border border-black/10 bg-white px-3 py-2 text-[10px]"
              >
                View
              </Link>

              <Link
                href={`/admin/stories/${item.id}/edit`}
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
          Story Gallery
        </p>

        <p className="mt-2 max-w-3xl text-[11px] leading-5 text-black/45">
          Each story item will have its own masonry gallery. Images can be
          uploaded in bulk, reordered with Move Up / Move Down, given alt text and
          managed from the story editor.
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

function TableHead({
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
