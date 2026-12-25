"use client";

import {useRouter} from "next/navigation";
import {saveBlogTag} from "@/app/admin/(protected)/blog/actions";
import { useTransition,useState } from "react";

type BlogTag = {
  id: string;
  name: string;
  slug: string;
  posts: number;
};



export default function BlogTagsEditor({initialTags}:{initialTags:BlogTag[]}) {
 const tags=initialTags;const router=useRouter();const [editing,setEditing]=useState<string|undefined>();const [message,setMessage]=useState("");const [isPending,startTransition]=useTransition();const [query,setQuery]=useState("");

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  const addTag=()=>{startTransition(async()=>{try{const result=await saveBlogTag({id:editing,name,slug:slug||name.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")});setMessage(result.message);if(result.success){setName("");setSlug("");setEditing(undefined);router.refresh();}}catch{setMessage("Could not save tag.");}});};

  const editTag=(id:string)=>{const tag=tags.find(t=>t.id===id);if(tag){setEditing(id);setName(tag.name);setSlug(tag.slug);}};

  return (
    <div className="pb-20">
      <div className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
          Blog / Journal
        </p>

        <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
          Blog Tags
        </h1>

        <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
          Create and manage reusable article tags.
        </p>
      </div>

      <p role="status" className="mb-4 text-[12px]">{message}</p>
      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        {/* ADD TAG */}
        <section className="h-fit border border-black/5 bg-white">
          <div className="border-b border-black/5 px-5 py-5">
            <h2 className="text-[18px] font-medium text-[#1d1d1b]">
              Add New Tag
            </h2>

            <p className="mt-1 text-[11px] text-black/40">
              Tags can be assigned to multiple blog posts.
            </p>
          </div>

          <div className="space-y-5 p-5">
            <div>
              <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
                Tag Name
              </label>

              <input
                aria-label="Tag Name" disabled={isPending} value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="Santorini"
                className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
              />
            </div>

            <div>
              <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
                Slug
              </label>

              <input
                aria-label="Tag Slug" disabled={isPending} value={slug}
                onChange={(event) =>
                  setSlug(event.target.value)
                }
                placeholder="santorini"
                className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
              />

              <p className="mt-2 text-[9px] leading-4 text-black/30">
                Leave empty to generate automatically from the tag name.
              </p>
            </div>

            <button
              type="button"
              onClick={addTag} disabled={isPending}
              className="w-full bg-[#1d1d1b] px-5 py-3 text-[11px] font-medium text-white"
            >
              {editing?"Update Tag":"Add Tag"}
            </button>
          </div>
        </section>

        {/* TAG LIST */}
        <section className="border border-black/5 bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-black/5 px-5 py-5 md:flex-row md:items-center">
            <div>
              <h2 className="text-[18px] font-medium text-[#1d1d1b]">
                All Tags
              </h2>

              <p className="mt-1 text-[10px] text-black/35">
                {tags.length} tags
              </p>
            </div>

            <input
              type="text"
              aria-label="Search tags" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search tags..."
              className="w-full border border-black/10 bg-white px-4 py-2.5 text-[11px] outline-none md:w-[220px]"
            />
          </div>

          <div className="hidden grid-cols-[1fr_1fr_100px_120px] gap-4 border-b border-black/5 bg-[#f8f6f3] px-5 py-3 md:grid">
            <Head>Tag</Head>
            <Head>Slug</Head>
            <Head>Posts</Head>
            <Head align="right">Action</Head>
          </div>

          {tags.filter(tag=>tag.name.toLowerCase().includes(query.toLowerCase())).map((tag) => (
            <div
              key={tag.id}
              className="grid gap-3 border-b border-black/5 p-5 last:border-b-0 md:grid-cols-[1fr_1fr_100px_120px] md:items-center"
            >
              <p className="text-[12px] font-medium text-[#1d1d1b]">
                {tag.name}
              </p>

              <p className="text-[10px] text-black/35">
                {tag.slug}
              </p>

              <span className="text-[11px] text-black/50">
                {tag.posts}
              </span>

              <div className="flex justify-start gap-2 md:justify-end">
                

                <button
                  type="button"
                  onClick={() => editTag(tag.id)}
                  className="border border-black/10 bg-white px-3 py-2 text-[10px]"
                >
                  Edit
                </button>
              </div>
            </div>
          ))}

          {tags.length === 0 && (
            <div className="p-10 text-center">
              <p className="text-[12px] font-medium text-[#1d1d1b]">
                No tags found
              </p>
            </div>
          )}
        </section>
      </div>

      <div className="mt-5 border border-black/5 bg-[#eee8e1] p-5">
        <p className="text-[11px] font-medium text-[#1d1d1b]">
          Tag Usage
        </p>

        <p className="mt-2 max-w-3xl text-[11px] leading-5 text-black/45">
          Post counts reflect saved assignments. Remove tag assignments from individual articles; tag records are retained.
        </p>
      </div>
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