import {archiveBlogPost} from "./actions";
import prisma from "@/lib/prisma";
import Link from "next/link";



export default async function AdminBlogPage({searchParams}:{searchParams:Promise<{q?:string;category?:string;status?:string}>}){
 const filters=await searchParams;const [records,categories,all]=await Promise.all([prisma.blogPost.findMany({where:{...(filters.q?{title:{contains:filters.q,mode:"insensitive"}}:{}),...(filters.category?{categoryId:filters.category}:{}),...(["PUBLISHED","DRAFT","ARCHIVED"].includes(filters.status??"")?{status:filters.status as "PUBLISHED"|"DRAFT"|"ARCHIVED"}:{})},include:{category:true},orderBy:{sortOrder:"asc"}}),prisma.blogCategory.findMany({orderBy:{sortOrder:"asc"}}),prisma.blogPost.findMany({select:{status:true,featured:true}})]);
 const blogs=records.map(post=>({...post,cover:post.coverImageUrl||"/images/blog/blog-1.jpg",author:post.authorName??"",publishDate:post.publishedAt?new Intl.DateTimeFormat("en-US",{month:"short",day:"2-digit",year:"numeric",timeZone:"UTC"}).format(post.publishedAt):"",category:post.category?.name??"Uncategorized",updatedAt:post.updatedAt.toLocaleDateString("en-GB")}));
  return (
    <div className="pb-20">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
            Content
          </p>

          <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            Blog / Journal
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
            Manage journal articles, categories, tags, featured posts and SEO
            settings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/blog/categories"
            className="border border-black/10 bg-white px-4 py-2.5 text-[11px] font-medium text-[#1d1d1b]"
          >
            Categories
          </Link>

          <Link
            href="/admin/blog/tags"
            className="border border-black/10 bg-white px-4 py-2.5 text-[11px] font-medium text-[#1d1d1b]"
          >
            Tags
          </Link>

          <Link
            href="/admin/blog/new"
            className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white"
          >
            + Add Blog
          </Link>
        </div>
      </div>

      {/* STATS */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Blogs" value={String(all.length)} />
        <StatCard label="Published" value={String(all.filter(p=>p.status==="PUBLISHED").length)} />
        <StatCard label="Featured" value={String(all.filter(p=>p.featured).length)} />
        <StatCard label="Categories" value={String(categories.length)} />
      </div>

      {/* FILTERS */}
      <form action="/admin/blog" className="mb-5 border border-black/5 bg-white p-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_200px_180px]">
          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Search
            </label>

            <input
              type="text"
              name="q" aria-label="Search Blog" defaultValue={filters.q} placeholder="Search blog..."
              className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
            />
          </div>

          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Category
            </label>

            <select name="category" aria-label="Category" defaultValue={filters.category??""} className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"><option value="">All Categories</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
          </div>

          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Status
            </label>

            <select name="status" aria-label="Status" defaultValue={filters.status??""} className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"><option value="">All Status</option><option value="PUBLISHED">Published</option><option value="DRAFT">Draft</option><option value="ARCHIVED">Archived</option></select>
          </div>
        </div>
      <button type="submit" className="mt-3 border border-black/10 px-4 py-2 text-[11px]">Apply Filters</button></form>

      {/* TABLE */}
      <div className="overflow-hidden border border-black/5 bg-white">
        <div className="hidden grid-cols-[100px_1.5fr_1fr_1fr_120px_100px_110px_120px] gap-4 border-b border-black/5 bg-[#f8f6f3] px-5 py-3 xl:grid">
          <Head>Cover</Head>
          <Head>Blog</Head>
          <Head>Category</Head>
          <Head>Author</Head>
          <Head>Date</Head>
          <Head>Featured</Head>
          <Head>Status</Head>
          <Head align="right">Action</Head>
        </div>

        {blogs.map((blog) => (
          <div
            key={blog.id}
            className="grid gap-4 border-b border-black/5 p-5 last:border-b-0 xl:grid-cols-[100px_1.5fr_1fr_1fr_120px_100px_110px_120px] xl:items-center"
          >
            <div className="h-[72px] w-[90px] overflow-hidden bg-[#eeeae5]">
              <img
                src={blog.cover}
                alt={blog.coverAlt||blog.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div>
              <p className="text-[13px] font-medium text-[#1d1d1b]">
                {blog.title}
              </p>

              <p className="mt-1 text-[10px] text-black/35">
                /blog/{blog.slug}
              </p>

              <p className="mt-1 text-[9px] text-black/25">
                Updated {blog.updatedAt}
              </p>
            </div>

            <span className="text-[11px] text-black/55">
              {blog.category}
            </span>

            <span className="text-[11px] text-black/55">
              {blog.author}
            </span>

            <span className="text-[10px] text-black/45">
              {blog.publishDate}
            </span>

            <span
              className={`inline-flex w-fit px-2 py-1 text-[9px] ${
                blog.featured
                  ? "bg-[#1d1d1b] text-white"
                  : "bg-[#f3f0ec] text-black/45"
              }`}
            >
              {blog.featured ? "Featured" : "Normal"}
            </span>

            <span className="inline-flex w-fit border border-black/5 bg-[#f3f0ec] px-2 py-1 text-[9px] text-black/55">
              {blog.status}
            </span>

            <div className="flex flex-wrap justify-start gap-2 xl:justify-end">
              <Link
                href={`/blog/${blog.slug}`}
                target="_blank"
                className="border border-black/10 bg-white px-3 py-2 text-[10px]"
              >
                View
              </Link>

              <Link
                href={`/admin/blog/${blog.id}/edit`}
                className="bg-[#1d1d1b] px-3 py-2 text-[10px] text-white"
              >
                Edit
              </Link>

              <form action={archiveBlogPost.bind(null,blog.id)}><button type="submit"
                className="border border-red-200 bg-white px-3 py-2 text-[10px] text-red-600" disabled={blog.status==="ARCHIVED"}>Archive</button></form>
            </div>
          </div>
        ))}
      </div>

      {/* INFO */}
      <div className="mt-5 border border-black/5 bg-[#eee8e1] p-5">
        <p className="text-[11px] font-medium text-[#1d1d1b]">
          Dynamic Journal
        </p>

        <p className="mt-2 max-w-3xl text-[11px] leading-5 text-black/45">
          Blog posts are stored in PostgreSQL. The frontend keeps
          the Journal branding while the public URL remains /blog for SEO.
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