"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import AdminImageUploader from "@/components/admin/media/AdminImageUploader";
import CompactGalleryManager from "@/components/admin/media/CompactGalleryManager";
import { defaultPortfolioItem, portfolioFieldNames, type PortfolioEditorData, type GalleryImageInput } from "@/lib/portfolio-editor-data";
import { savePortfolioItem } from "@/app/admin/(protected)/portfolio/actions";

type PortfolioFormProps = {
  mode: "create" | "edit";
  initialData?: PortfolioEditorData;
  categories: {id:string;name:string}[];
};

export default function PortfolioForm({
  mode, initialData, categories,
}: PortfolioFormProps) {
  const editing = mode === "edit";

  const [gallery, setGallery] = useState<GalleryImageInput[]>(initialData?.gallery ?? []);
  const [coverImageUrl, setCoverImageUrl] = useState(initialData?.coverImageUrl ?? "");
  const [coverAlt, setCoverAlt] = useState(initialData?.coverAlt ?? "");
  const [ogImageUrl, setOgImageUrl] = useState(initialData?.ogImageUrl ?? "");
  const [twitterImageUrl, setTwitterImageUrl] = useState(initialData?.twitterImageUrl ?? "");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const [galleryUploading, setGalleryUploading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  function save(draft = false) {
    if (galleryUploading) { setMessage("Wait for gallery uploads to finish before saving."); return; }
    if (!formRef.current) return;
    const form = new FormData(formRef.current);
    const fields = Object.fromEntries(Object.entries(defaultPortfolioItem).map(([key,value]) => [key, typeof value === "boolean" ? form.get(key) === "on" : String(form.get(key) ?? value)])) as typeof defaultPortfolioItem;
    const data = { ...fields, id: initialData?.id, gallery, coverImageUrl, coverAlt, ogImageUrl, twitterImageUrl, ...(draft ? { status: "draft" } : !editing ? { status: "published" } : {}) };
    setMessage("");
    startTransition(async () => {
      try { const result = await savePortfolioItem(data); setMessage(result.message); if(result.success && result.gallery) setGallery(result.gallery); if(result.success && result.id) router.push(`/admin/portfolio/${result.id}/edit`); router.refresh(); }
      catch { setMessage("Could not save. Please try again."); }
    });
  }

  return (
    <form ref={formRef} onSubmit={event => {event.preventDefault(); save();}} className="pb-20">
      {/* HEADER */}

      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.15em] text-black/35">
            <Link
              href="/admin/portfolio"
              className="hover:text-black"
            >
              Portfolio
            </Link>

            <span>/</span>

            <span>
              {editing ? "Edit Portfolio" : "Add Portfolio"}
            </span>
          </div>

          <h1 className="mt-3 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            {editing
              ? "Edit Portfolio"
              : "Add Portfolio"}
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
            Manage portfolio content, cover image, masonry gallery
            and SEO settings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {editing && (
            <a
              href={`/portfolio/${initialData?.slug ?? ""}`}
              target="_blank"
              rel="noreferrer"
              className="border border-black/10 bg-white px-4 py-2.5 text-[11px]"
            >
              View Portfolio
            </a>
          )}

          <button
            type="button" onClick={() => save(true)} disabled={isPending}
            className="border border-black/10 bg-white px-4 py-2.5 text-[11px]"
          >
            Save Draft
          </button>

          <button
            type="submit" disabled={isPending}
            className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white"
          >
            {editing ? "Update Portfolio" : "Publish Portfolio"}
          </button>
        </div>
      </div>

      <p role="status" className="mb-4 text-[12px]">{message}</p>
      <fieldset disabled={isPending} className="space-y-6">
        {/* BASIC INFO */}

        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Portfolio Information"
            description="Main portfolio information displayed on the website."
          />

          <div className="space-y-5 p-5">
            <Field
              label="Portfolio Title"
              defaultValue={initialData?.title ?? defaultPortfolioItem.title}
              placeholder="Enter portfolio title"
            />

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Slug"
                defaultValue={initialData?.slug ?? defaultPortfolioItem.slug}
                placeholder="wedding"
              />

              <SelectField
                label="Category"
                defaultValue={initialData?.categoryId ?? defaultPortfolioItem.categoryId}
                options={[{label:"Select Category",value:""}, ...categories.map(category => ({label:category.name,value:category.id}))]}
              />
            </div>

            <TextArea
              label="Short Description"
              defaultValue={initialData?.shortDescription ?? defaultPortfolioItem.shortDescription}
              rows={4}
            />

            <TextArea
              label="Full Description"
              defaultValue={initialData?.description ?? defaultPortfolioItem.description}
              rows={7}
            />

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Location"
                defaultValue={initialData?.location ?? defaultPortfolioItem.location}
                placeholder="Greece"
              />

              <Field
                label="Event / Portfolio Date"
                defaultValue={initialData?.eventDate ?? defaultPortfolioItem.eventDate}
                type="date"
              />
            </div>
          </div>
        </section>

        {/* COVER IMAGE */}

        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Cover Image"
            description="Primary image used on portfolio listing and social previews."
          />

          <div className="p-5">
            <AdminImageUploader label="Portfolio Cover" value={coverImageUrl} altValue={coverAlt} folder="portfolio/covers" onChange={setCoverImageUrl} onAltChange={setCoverAlt} />
          </div>
        </section>

        <CompactGalleryManager value={gallery} onChange={setGallery} folder="portfolio/gallery" onUploadingChange={setGalleryUploading} />

        {/* DISPLAY SETTINGS */}

        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Display Settings"
            description="Control portfolio visibility and homepage placement."
          />

          <div className="space-y-5 p-5">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              

              <ToggleField
                label="Featured"
                description="Allow this portfolio to appear in featured sections."
                defaultChecked={initialData?.featured ?? defaultPortfolioItem.featured}
              />

              <ToggleField
                label="Show On Homepage"
                description="Allow selection for homepage portfolio preview."
                defaultChecked={initialData?.showOnHomepage ?? defaultPortfolioItem.showOnHomepage}
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Sort Order"
                defaultValue={initialData?.sortOrder ?? defaultPortfolioItem.sortOrder}
              />

              <SelectField
                label="Status"
                defaultValue={initialData?.status ?? defaultPortfolioItem.status}
                options={[
                  {
                    label: "Draft",
                    value: "draft",
                  },
                  {
                    label: "Published",
                    value: "published",
                  },
                  {
                    label: "Archived",
                    value: "archived",
                  },
                ]}
              />
            </div>
          </div>
        </section>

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
              Portfolio-specific search and social metadata.
            </p>
          </div>

          <div className="space-y-7 p-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="SEO Title"
                defaultValue={initialData?.seoTitle ?? defaultPortfolioItem.seoTitle}
              />

              <Field
                label="Focus Keyword"
                defaultValue={initialData?.focusKeyword ?? defaultPortfolioItem.focusKeyword}
              />
            </div>

            <TextArea
              label="Meta Description"
              defaultValue={initialData?.metaDescription ?? defaultPortfolioItem.metaDescription}
              rows={4}
            />

            <Field
              label="Secondary Keywords"
              defaultValue={initialData?.secondaryKeywords ?? defaultPortfolioItem.secondaryKeywords}
            />

            <Field
              label="Canonical URL"
              defaultValue={initialData?.canonicalUrl ?? defaultPortfolioItem.canonicalUrl}
            />

            {/* OG */}

            <div className="border-t border-black/5 pt-6">
              <h3 className="text-[14px] font-medium">
                Open Graph
              </h3>

              <div className="mt-5 space-y-5">
                <Field
                  label="OG Title"
                  defaultValue={initialData?.ogTitle ?? defaultPortfolioItem.ogTitle}
                />

                <TextArea
                  label="OG Description"
                  defaultValue={initialData?.ogDescription ?? defaultPortfolioItem.ogDescription}
                  rows={3}
                />

                <AdminImageUploader label="OG Image" value={ogImageUrl} altValue={coverAlt} folder="portfolio/seo" onChange={setOgImageUrl} onAltChange={setCoverAlt} />
              </div>
            </div>

            {/* TWITTER */}

            <div className="border-t border-black/5 pt-6">
              <h3 className="text-[14px] font-medium">
                Twitter / X
              </h3>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <Field label="Twitter Title" defaultValue={initialData?.twitterTitle ?? defaultPortfolioItem.twitterTitle} />

                
              </div>

              <div className="mt-5">
<AdminImageUploader label="Twitter Image" value={twitterImageUrl} altValue={coverAlt} folder="portfolio/seo" onChange={setTwitterImageUrl} onAltChange={setCoverAlt} />
                <TextArea
                  label="Twitter Description"
                  rows={3}
                defaultValue={initialData?.twitterDescription ?? defaultPortfolioItem.twitterDescription} />
              </div>
            </div>

            {/* ROBOTS */}

            <div className="border-t border-black/5 pt-6">
              <h3 className="text-[14px] font-medium">
                Search Visibility
              </h3>

              <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <ToggleField
                  label="Index"
                  description="Allow search engines to index this portfolio."
                  defaultChecked={initialData?.allowIndex ?? defaultPortfolioItem.allowIndex}
                />

                <ToggleField
                  label="Follow"
                  description="Allow search engines to follow links."
                  defaultChecked={initialData?.allowFollow ?? defaultPortfolioItem.allowFollow}
                />

                

                
              </div>
            </div>

            {/* SCHEMA */}

            <div className="border-t border-black/5 pt-6">
              <SelectField
                label="Schema Type"
                defaultValue={initialData?.schemaType ?? defaultPortfolioItem.schemaType}
                options={[
                  {
                    label: "CollectionPage",
                    value: "CollectionPage",
                  },
                  {
                    label: "ImageGallery",
                    value: "ImageGallery",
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
                  placeholder='{"@context":"https://schema.org", ...}'
                defaultValue={initialData?.customSchemaJson ?? defaultPortfolioItem.customSchemaJson} />
              </div>
            </div>
          </div>
        </section>
      </fieldset>

      {/* BOTTOM SAVE */}

      <div className="mt-6 flex flex-col justify-between gap-4 border border-black/5 bg-[#eee8e1] p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[12px] font-medium text-[#1d1d1b]">
            Portfolio Settings
          </p>

          <p className="mt-1 text-[10px] text-black/40">
            Save portfolio content and gallery to PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button" onClick={() => save(true)} disabled={isPending}
            className="border border-black/10 bg-white px-5 py-3 text-[11px]"
          >
            Save Draft
          </button>

          <button
            type="submit" disabled={isPending}
            className="bg-[#1d1d1b] px-6 py-3 text-[11px] font-medium text-white"
          >
            {editing ? "Update Portfolio" : "Publish Portfolio"}
          </button>
        </div>
      </div>
    </form>
  );
}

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
  suffix,
  type = "text",
}: {
  label: string;
  defaultValue?: string;
  placeholder?: string;
  suffix?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <div className="flex">
        <input
          name={portfolioFieldNames[label]}
          aria-label={label}
          type={type}
          defaultValue={defaultValue}
          placeholder={placeholder}
          className="min-w-0 flex-1 border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
        />

        {suffix && (
          <div className="flex items-center border border-l-0 border-black/10 bg-[#f3f0ec] px-3 text-[10px] text-black/40">
            {suffix}
          </div>
        )}
      </div>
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
          name={portfolioFieldNames[label]}
          aria-label={label}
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
          name={portfolioFieldNames[label]}
          aria-label={label}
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
          name={portfolioFieldNames[label]}
          aria-label={label}
        type="checkbox"
        defaultChecked={defaultChecked}
        className="mt-1"
      />
    </label>
  );
}
