"use client";

import Link from "next/link";
import {useRouter} from "next/navigation";
import AdminImageUploader from "@/components/admin/media/AdminImageUploader";
import {defaultBlogItem,blogFieldNames,type BlogEditorData} from "@/lib/blog-editor-data";
import {saveBlogPost} from "@/app/admin/(protected)/blog/actions";
import { useRef,useTransition,useState } from "react";

type BlogFormProps = {
  mode: "create" | "edit";
  initialData?:BlogEditorData;categories:{id:string;name:string}[];tags:{id:string;name:string}[];
};

export default function BlogForm({mode,initialData,categories,tags}:BlogFormProps){
 const editing=mode==="edit",defaults=defaultBlogItem;
 const [publishMode,setPublishMode]=useState<"publish"|"draft"|"scheduled"|"archived">(initialData?.status==="archived"?"archived":initialData?.status!=="published"?"draft":initialData?.scheduledAt?"scheduled":"publish");
 const [coverImageUrl,setCoverImageUrl]=useState(initialData?.coverImageUrl??"");const [coverAlt,setCoverAlt]=useState(initialData?.coverAlt??"");const [ogImageUrl,setOgImageUrl]=useState(initialData?.ogImageUrl??"");const [twitterImageUrl,setTwitterImageUrl]=useState(initialData?.twitterImageUrl??"");
 const [message,setMessage]=useState("");const [isPending,startTransition]=useTransition();const formRef=useRef<HTMLFormElement>(null);const router=useRouter();
 function save(draft=false){if(!formRef.current)return;const form=new FormData(formRef.current);const fields=Object.fromEntries(Object.entries(defaults).map(([key,value])=>[key,typeof value==="boolean"?form.get(key)==="on":String(form.get(key)??value)])) as typeof defaults;
 const scheduledAt=publishMode==="scheduled"&&fields.scheduledAt?fields.scheduledAt+"Z":"";
 if(!draft&&publishMode==="scheduled"&&!scheduledAt){setMessage("Choose a schedule date.");return;}
 const status=draft?"draft":publishMode==="archived"?"archived":publishMode==="scheduled"?"published":!editing?"published":publishMode==="publish"?"published":"draft";
 const data={...fields,id:initialData?.id,coverImageUrl,coverAlt,ogImageUrl,twitterImageUrl,tagIds:form.getAll("tagIds").map(String),scheduledAt,publishedAt:fields.publishedAt||scheduledAt,status};setMessage("");startTransition(async()=>{try{const result=await saveBlogPost(data);setMessage(result.message);if(result.success&&result.id)router.push(`/admin/blog/${result.id}/edit`);router.refresh();}catch{setMessage("Could not save article. Please try again.");}});}
 return (
    <form ref={formRef} onSubmit={event=>{event.preventDefault();save();}} className="pb-20">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.15em] text-black/35">
            <Link href="/admin/blog" className="hover:text-black">
              Blog / Journal
            </Link>

            <span>/</span>

            <span>{editing ? "Edit Blog" : "Add Blog"}</span>
          </div>

          <h1 className="mt-3 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            {editing ? "Edit Blog" : "Add Blog"}
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
            Manage article content, category, tags, cover image, publishing and
            SEO settings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {editing && (
            <a
              href={`/blog/${initialData?.slug??""}`}
              target="_blank"
              rel="noreferrer"
              className="border border-black/10 bg-white px-4 py-2.5 text-[11px]"
            >
              View Blog
            </a>
          )}

          <button type="button" onClick={()=>save(true)} disabled={isPending} className="border border-black/10 bg-white px-4 py-2.5 text-[11px]">
            Save Draft
          </button>

          <button type="submit" disabled={isPending} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white">
            {editing ? "Update Blog" : "Publish Blog"}
          </button>
        </div>
      </div>

      <p role="status" className="mb-4 text-[12px]">{message}</p>
      <fieldset disabled={isPending} className="space-y-6">
        {/* BASIC INFO */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Blog Information"
            description="Main article information used on the Journal listing and detail page."
          />

          <div className="space-y-5 p-5">
            <Field
              label="Blog Title"
              defaultValue={initialData?.title??defaults.title}
              placeholder="Enter blog title"
            />

            <Field
              label="Slug"
              defaultValue={initialData?.slug??defaults.slug}
              placeholder="best-wedding-locations-santorini"
            />

            <TextArea
              label="Excerpt"
              defaultValue={initialData?.excerpt??defaults.excerpt}
              rows={4}
            />

            <div className="grid gap-5 md:grid-cols-2">
              <SelectField
                label="Category"
                defaultValue={initialData?.categoryId??defaults.categoryId}
                options={[{label:"Select Category",value:""},...categories.map(c=>({label:c.name,value:c.id}))]}
              />

              <Field
                label="Author"
                defaultValue={initialData?.authorName??defaults.authorName}
              />
            </div>
          </div>
        </section>

        {/* TAGS */}
        <section className="border border-black/5 bg-white"><SectionHeader title="Tags" description="Assign reusable database tags to this article."/><div className="space-y-5 p-5"><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{tags.map(tag=><label key={tag.id} className="flex items-center gap-3 border border-black/10 bg-[#f8f6f3] px-4 py-3 text-[11px]"><input type="checkbox" name="tagIds" value={tag.id} defaultChecked={initialData?.tagIds.includes(tag.id)??false}/>{tag.name}</label>)}</div><Link href="/admin/blog/tags" className="text-[11px] underline">Manage Tags</Link></div></section>

        {/* COVER */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Cover Image"
            description="Main image used on Journal cards and the article detail page."
          />

          <div className="p-5">
            <AdminImageUploader label="Blog Cover Image" value={coverImageUrl} altValue={coverAlt} folder="blog/covers" onChange={setCoverImageUrl} onAltChange={setCoverAlt}/>
          </div>
        </section>

        {/* CONTENT EDITOR */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Article Content"
            description="Plain-text article content. Paragraphs are separated by blank lines."
          />

          <div className="p-5">
            <RichTextEditor defaultValue={initialData?.content??defaults.content}/>
          </div>
        </section>

        {/* PUBLISHING */}
        <section className="border border-black/5 bg-white"><SectionHeader title="Publishing" description="Control publication status and saved dates. Scheduled times use UTC."/><div className="space-y-5 p-5"><div className="grid gap-4 md:grid-cols-3">{([['publish','Publish','Make this article publicly available.'],['draft','Draft','Keep this article hidden.'],['scheduled','Scheduled','Publish when the saved date arrives.'],['archived','Archived','Hide this article without deleting it.']] as const).map(([value,title,description])=><PublishCard key={value} title={title} description={description} active={publishMode===value} onClick={()=>setPublishMode(value)}/>)}</div><Field label="Publish Date" type="date" defaultValue={initialData?.publishedAt??defaults.publishedAt}/><Field label="Schedule Date (UTC)" type="datetime-local" defaultValue={initialData?.scheduledAt??defaults.scheduledAt}/><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"><ToggleField label="Featured Blog" description="Feature this article in highlighted sections." defaultChecked={initialData?.featured??defaults.featured}/><ToggleField label="Show On Homepage" description="Allow this article in homepage selections." defaultChecked={initialData?.showOnHomepage??defaults.showOnHomepage}/></div><Field label="Sort Order" defaultValue={initialData?.sortOrder??defaults.sortOrder}/></div></section>

        {/* SEO */}
        <section className="border border-black/5 bg-white">
          <div className="border-b border-black/5 px-5 py-5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-black/35">
              Search Engine Optimization
            </p>

            <h2 className="mt-2 text-[20px] font-medium text-[#1d1d1b]">
              SEO Settings
            </h2>

            <p className="mt-1 text-[11px] text-black/40">
              Article-specific search, social and structured metadata.
            </p>
          </div>

          <div className="space-y-7 p-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="SEO Title"
                defaultValue={initialData?.seoTitle??defaults.seoTitle}
              />

              <Field
                label="Focus Keyword"
                defaultValue={initialData?.focusKeyword??defaults.focusKeyword}
              />
            </div>

            <TextArea
              label="Meta Description"
              defaultValue={initialData?.metaDescription??defaults.metaDescription}
              rows={4}
            />

            <Field
              label="Secondary Keywords"
              defaultValue={initialData?.secondaryKeywords??defaults.secondaryKeywords}
            />

            <Field
              label="Canonical URL"
              defaultValue={initialData?.canonicalUrl??defaults.canonicalUrl}
            />

            {/* OG */}
            <div className="border-t border-black/5 pt-6">
              <h3 className="text-[14px] font-medium">
                Open Graph
              </h3>

              <div className="mt-5 space-y-5">
                <Field
                  label="OG Title"
                  defaultValue={initialData?.ogTitle??defaults.ogTitle}
                />

                <TextArea
                  label="OG Description"
                  defaultValue={initialData?.ogDescription??defaults.ogDescription}
                  rows={3}
                />

                <AdminImageUploader label="OG Image" value={ogImageUrl} altValue={coverAlt} folder="blog/seo" onChange={setOgImageUrl} onAltChange={setCoverAlt}/>
              </div>
            </div>

            {/* TWITTER */}
            <div className="border-t border-black/5 pt-6">
              <h3 className="text-[14px] font-medium">
                Twitter / X
              </h3>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <AdminImageUploader label="Twitter Image" value={twitterImageUrl} altValue={coverAlt} folder="blog/seo" onChange={setTwitterImageUrl} onAltChange={setCoverAlt}/>
                <Field
                  label="Twitter Title"
                  defaultValue={initialData?.twitterTitle??defaults.twitterTitle}
                />

                
              </div>

              <div className="mt-5">
                <TextArea
                  label="Twitter Description"
                  rows={3} defaultValue={initialData?.twitterDescription??defaults.twitterDescription}
                />
              </div>
            </div>

            {/* ARTICLE SEO */}
            

            {/* VISIBILITY */}
            <div className="border-t border-black/5 pt-6">
              <h3 className="text-[14px] font-medium">
                Search Visibility
              </h3>

              <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <ToggleField
                  label="Index"
                  description="Allow search engines to index this article."
                  defaultChecked={initialData?.allowIndex??defaults.allowIndex}
                />

                <ToggleField
                  label="Follow"
                  description="Allow search engines to follow links."
                  defaultChecked={initialData?.allowFollow??defaults.allowFollow}
                />

                

                
              </div>
            </div>

            {/* SCHEMA */}
            <div className="border-t border-black/5 pt-6">
              <SelectField
                label="Schema Type"
                defaultValue={initialData?.schemaType??defaults.schemaType}
                options={[
                  {
                    label: "Article",
                    value: "Article",
                  },
                  {
                    label: "BlogPosting",
                    value: "BlogPosting",
                  },
                  {
                    label: "NewsArticle",
                    value: "NewsArticle",
                  },
                  {
                    label: "WebPage",
                    value: "WebPage",
                  },
                ]}
              />

              <div className="mt-5">
                <TextArea
                  label="Custom Schema JSON"
                  rows={8}
                  placeholder='{"@context":"https://schema.org", ...}' defaultValue={initialData?.customSchemaJson??defaults.customSchemaJson}
                />
              </div>
            </div>
          </div>
        </section>
      </fieldset>

      {/* SAVE */}
      <div className="mt-6 flex flex-col justify-between gap-4 border border-black/5 bg-[#eee8e1] p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[12px] font-medium text-[#1d1d1b]">
            Blog Settings
          </p>

          <p className="mt-1 text-[10px] text-black/40">
            Save article content and SEO information to PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={()=>save(true)} disabled={isPending} className="border border-black/10 bg-white px-5 py-3 text-[11px]">
            Save Draft
          </button>

          <button type="submit" disabled={isPending} className="bg-[#1d1d1b] px-6 py-3 text-[11px] font-medium text-white">
            {editing ? "Update Blog" : "Publish Blog"}
          </button>
        </div>
      </div>
    </form>
  );
}

/* =========================
   RICH CONTENT EDITOR UI
========================= */

function RichTextEditor({
  defaultValue,
}: {
  defaultValue?: string;
}) {
  return (
    <div className="overflow-hidden border border-black/10">
      <div className="flex flex-wrap gap-1 border-b border-black/10 bg-[#f8f6f3] p-2">
        <EditorButton label="H2" />
        <EditorButton label="H3" />
        <EditorButton label="B" />
        <EditorButton label="I" />
        <EditorButton label="U" />
        <EditorButton label="Link" />
        <EditorButton label="Image" />
        <EditorButton label="Quote" />
        <EditorButton label="• List" />
        <EditorButton label="1. List" />
      </div>

      <textarea
        name="content" aria-label="Article Content"
        rows={18}
        defaultValue={defaultValue}
        placeholder="Write your article content..."
        className="w-full resize-y bg-white px-5 py-5 text-[13px] leading-7 outline-none"
      />
    </div>
  );
}

function EditorButton({
  label,
}: {
  label: string;
}) {
  return (
    <button
      type="button" disabled title="Article content is plain text"
      className="min-w-[34px] border border-black/10 bg-white px-3 py-2 text-[10px] hover:bg-[#eee8e1]"
    >
      {label}
    </button>
  );
}

/* =========================
   COMMON COMPONENTS
========================= */

function SectionHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="border-b border-black/5 px-5 py-5">
      <h2 className="text-[18px] font-medium text-[#1d1d1b]">
        {title}
      </h2>

      <p className="mt-1 text-[11px] leading-5 text-black/40">
        {description}
      </p>
    </div>
  );
}

function Field({
  label,
  defaultValue,
  placeholder,
  type = "text",
}: {
  label: string;
  defaultValue?: string;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <input
        name={blogFieldNames[label]} aria-label={label}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
      />
    </div>
  );
}

function TextArea({
  label,
  defaultValue,
  placeholder,
  rows = 4,
}: {
  label: string;
  defaultValue?: string;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <textarea
        name={blogFieldNames[label]} aria-label={label}
        rows={rows}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] leading-6 outline-none focus:border-black/30"
      />
    </div>
  );
}

function SelectField({
  label,
  defaultValue,
  options,
}: {
  label: string;
  defaultValue: string;
  options: Array<{
    label: string;
    value: string;
  }>;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <select
        name={blogFieldNames[label]} aria-label={label}
        defaultValue={defaultValue}
        className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}



function PublishCard({
  title,
  description,
  active,
  onClick,
}: {
  title: string;
  description: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border p-5 text-left ${
        active
          ? "border-[#1d1d1b] bg-[#1d1d1b] text-white"
          : "border-black/10 bg-white"
      }`}
    >
      <p className="text-[12px] font-medium">
        {title}
      </p>

      <p
        className={`mt-2 text-[10px] leading-5 ${
          active ? "text-white/55" : "text-black/40"
        }`}
      >
        {description}
      </p>
    </button>
  );
}

function ToggleField({
  label,
  description,
  defaultChecked = false,
}: {
  label: string;
  description: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 border border-black/5 bg-[#f8f6f3] p-4">
      <div>
        <p className="text-[11px] font-medium text-[#1d1d1b]">
          {label}
        </p>

        <p className="mt-1 text-[10px] leading-5 text-black/40">
          {description}
        </p>
      </div>

      <input
        type="checkbox" name={blogFieldNames[label]} aria-label={label}
        defaultChecked={defaultChecked}
        className="mt-1"
      />
    </label>
  );
}