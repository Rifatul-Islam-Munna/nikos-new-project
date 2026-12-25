"use client";

import { useState, useTransition, type FormEvent } from "react";
import type { Page, PageSeo } from "@/generated/prisma/client";
import { saveHomePageSettings } from "./actions";

type Settings = Pick<Page, "title" | "status" | "showInNav" | "showInFooter">;
const fieldClass = "mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30";

export default function HomePageSettingsEditor({ page, seo, indexFallback, followFallback }: {
  page: Settings | null; seo: PageSeo | null; indexFallback: boolean; followFallback: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !page) return;
    const form = new FormData(event.currentTarget);
    setMessage("");
    startTransition(async () => {
      try { setMessage((await saveHomePageSettings(form)).message); }
      catch { setMessage("Home page settings could not be saved."); }
    });
  }

  return (
    <form id="home-page-settings" onSubmit={submit} className="space-y-5">
      <fieldset disabled={pending || !page} className="min-w-0 space-y-5">
        <section className="border border-black/5 bg-white">
          <div className="border-b border-black/5 px-5 py-5">
            <h2 className="text-[18px] font-medium text-[#1d1d1b]">Home Page Settings</h2>
            <p className="mt-1 text-[11px] text-black/40">Page-wide settings are saved separately from the Home sections.</p>
          </div>
          <div className="space-y-5 p-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field name="title" label="Page Title" value={page?.title} maxLength={160} required />
              <label className="block text-[11px] font-medium">
                Publication Status
                <select name="status" defaultValue={page?.status ?? "PUBLISHED"} className={fieldClass}>
                  <option value="PUBLISHED">Published</option>
                  <option value="DRAFT">Draft</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Flag name="showInNav" label="Show in Navigation" checked={page?.showInNav ?? false} />
              <Flag name="showInFooter" label="Show in Footer" checked={page?.showInFooter ?? false} />
            </div>
          </div>
        </section>

        <section className="border border-black/5 bg-white">
          <div className="border-b border-black/5 px-5 py-5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-black/35">Search Engine Optimization</p>
            <h2 className="mt-2 text-[20px] font-medium text-[#1d1d1b]">SEO Settings</h2>
            <p className="mt-1 text-[11px] text-black/40">Page-specific SEO settings for Google and social media. Leave optional metadata blank to use the existing fallback.</p>
          </div>
          <div className="space-y-7 p-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field name="seoTitle" label="SEO Title" value={seo?.seoTitle} maxLength={200} />
              <Field name="focusKeyword" label="Focus Keyword" value={seo?.focusKeyword} maxLength={200} />
            </div>
            <Field name="metaDescription" label="Meta Description" value={seo?.metaDescription} maxLength={1000} rows={4} />
            <Field name="secondaryKeywords" label="Secondary Keywords" value={seo?.secondaryKeywords} maxLength={1000} />
            <Field name="canonicalUrl" label="Canonical URL" value={seo?.canonicalUrl} maxLength={2048} />

            <div className="space-y-5 border-t border-black/5 pt-6">
              <h3 className="text-[14px] font-medium">Open Graph</h3>
              <Field name="ogTitle" label="OG Title" value={seo?.ogTitle} maxLength={200} />
              <Field name="ogDescription" label="OG Description" value={seo?.ogDescription} maxLength={1000} rows={4} />
              <Field name="ogImageUrl" label="OG Image URL" value={seo?.ogImageUrl} maxLength={2048} />
            </div>
            <div className="space-y-5 border-t border-black/5 pt-6">
              <h3 className="text-[14px] font-medium">Twitter / X</h3>
              <div className="grid gap-5 md:grid-cols-2">
                <Field name="twitterTitle" label="Twitter Title" value={seo?.twitterTitle} maxLength={200} />
                <label className="block text-[11px] font-medium">
                  Twitter Card
                  <select name="twitterCard" defaultValue={seo?.twitterCard ?? ""} className={fieldClass}>
                    <option value="">Inherit global setting</option>
                    <option value="summary">Summary</option>
                    <option value="summary_large_image">Summary with large image</option>
                  </select>
                </label>
              </div>
              <Field name="twitterDescription" label="Twitter Description" value={seo?.twitterDescription} maxLength={1000} rows={4} />
              <Field name="twitterImageUrl" label="Twitter Image URL" value={seo?.twitterImageUrl} maxLength={2048} />
            </div>
            <div className="space-y-5 border-t border-black/5 pt-6">
              <h3 className="text-[14px] font-medium">Search Visibility</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Flag name="allowIndex" label="Index" checked={seo?.allowIndex ?? indexFallback} />
                <Flag name="allowFollow" label="Follow" checked={seo?.allowFollow ?? followFallback} />
                <Flag name="allowImageIndex" label="Image Indexing" checked={seo?.allowImageIndex ?? true} />
                <Flag name="allowVideoPreview" label="Video Preview" checked={seo?.allowVideoPreview ?? true} />
                <Flag name="allowLargePreview" label="Large Image Preview" checked={seo?.allowLargePreview ?? true} />
              </div>
            </div>
            <div className="space-y-5 border-t border-black/5 pt-6">
              <Field name="schemaType" label="Schema Type" value={seo?.schemaType} maxLength={80} />
              <Field name="customSchemaJson" label="Custom Schema JSON" value={seo?.customSchemaJson == null ? "" : JSON.stringify(seo.customSchemaJson, null, 2)} maxLength={20000} rows={8} />
              <p className="text-[11px] text-black/45">Schema fields are stored here. The public Home route continues to use its existing structured data.</p>
            </div>
          </div>
        </section>
      </fieldset>
      <p role="status" className="text-[12px]">{pending ? "Saving Home settings…" : message || (!page ? "Home page record not found." : "")}</p>
    </form>
  );
}

function Field({ name, label, value, maxLength, required, rows }: {
  name: string; label: string; value?: string | null; maxLength: number; required?: boolean; rows?: number;
}) {
  const props = { name, maxLength, required, defaultValue: value ?? "", className: fieldClass };
  return <label className="block text-[11px] font-medium">{label}{rows ? <textarea {...props} rows={rows} /> : <input {...props} />}</label>;
}

function Flag({ name, label, checked }: { name: string; label: string; checked: boolean }) {
  return <label className="flex items-center gap-2 border border-black/5 p-4 text-[11px]">
    <input type="checkbox" name={name} defaultChecked={checked} />{label}
  </label>;
}
