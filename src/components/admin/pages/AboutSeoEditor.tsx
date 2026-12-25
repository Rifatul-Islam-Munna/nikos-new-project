"use client";

import { useState, useTransition } from "react";
import AdminImageUploader from "@/components/admin/media/AdminImageUploader";
import { saveAboutSeo, type AdminAboutSeoContent } from "@/app/admin/(protected)/pages/about/actions";

export default function AboutSeoEditor({ initialData }: { initialData: AdminAboutSeoContent }) {
  const [data, setData] = useState(initialData);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  function updateField<K extends keyof AdminAboutSeoContent>(key: K, value: AdminAboutSeoContent[K]) { setData(current => ({ ...current, [key]: value })); }
  function handleSave() {
    setMessage("");
    startTransition(async () => {
      try { const result = await saveAboutSeo(data); setMessage(result.message); }
      catch { setMessage("Could not save. Please try again."); }
    });
  }
  return (
    <section id="about-seo" className="border border-black/5 bg-white">
      <div className="border-b border-black/5 px-5 py-5">
        <p className="text-[10px] uppercase tracking-[0.18em] text-black/35">Search Engine Optimization</p>
        <h2 className="mt-2 text-[20px] font-medium text-[#1d1d1b]">About Page SEO</h2>
        <p className="mt-1 text-[11px] text-black/40">Search, social and structured metadata for the About page. Empty text fields inherit global metadata.</p>
      </div>
      <fieldset disabled={isPending} className="space-y-7 p-5">
        <div className="grid gap-5 md:grid-cols-2"><label className="block text-[11px] font-medium text-[#1d1d1b]">SEO Title<input type="text" value={data.seoTitle} onChange={event => updateField("seoTitle", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label><label className="block text-[11px] font-medium text-[#1d1d1b]">Focus Keyword<input type="text" value={data.focusKeyword} onChange={event => updateField("focusKeyword", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label></div>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Meta Description<textarea rows={4} value={data.metaDescription} onChange={event => updateField("metaDescription", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] resize-y leading-6 outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Secondary Keywords<input type="text" value={data.secondaryKeywords} onChange={event => updateField("secondaryKeywords", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Canonical URL<input type="text" value={data.canonicalUrl} onChange={event => updateField("canonicalUrl", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        <div className="border-t border-black/5 pt-6">
          <h3 className="text-[14px] font-medium text-[#1d1d1b]">Open Graph</h3>
          <div className="mt-5 space-y-5"><label className="block text-[11px] font-medium text-[#1d1d1b]">OG Title<input type="text" value={data.ogTitle} onChange={event => updateField("ogTitle", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label><label className="block text-[11px] font-medium text-[#1d1d1b]">OG Description<textarea rows={4} value={data.ogDescription} onChange={event => updateField("ogDescription", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] resize-y leading-6 outline-none focus:border-black/30" /></label><AdminImageUploader label="OG Image" value={data.ogImageUrl} altValue={data.ogImageAlt} folder="about/seo" recommendedSize="1200 × 630 px" ratio="1.91:1" onChange={url => updateField("ogImageUrl", url)} onAltChange={alt => updateField("ogImageAlt", alt)} /></div>
        </div>
        <div className="border-t border-black/5 pt-6">
          <h3 className="text-[14px] font-medium text-[#1d1d1b]">Twitter / X</h3>
          <div className="mt-5 space-y-5">
            <div className="grid gap-5 md:grid-cols-2"><label className="block text-[11px] font-medium text-[#1d1d1b]">Twitter Title<input type="text" value={data.twitterTitle} onChange={event => updateField("twitterTitle", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
              <label className="block text-[11px] font-medium">Twitter Card<select value={data.twitterCard} onChange={event => updateField("twitterCard", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"><option value="summary_large_image">Summary Large Image</option><option value="summary">Summary</option></select></label>
            </div>
            <label className="block text-[11px] font-medium text-[#1d1d1b]">Twitter Description<textarea rows={4} value={data.twitterDescription} onChange={event => updateField("twitterDescription", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] resize-y leading-6 outline-none focus:border-black/30" /></label><AdminImageUploader label="Twitter Image" value={data.twitterImageUrl} altValue={data.twitterImageAlt} folder="about/seo" recommendedSize="1200 × 630 px" ratio="1.91:1" onChange={url => updateField("twitterImageUrl", url)} onAltChange={alt => updateField("twitterImageAlt", alt)} />
          </div>
        </div>
        <div className="border-t border-black/5 pt-6">
          <h3 className="text-[14px] font-medium text-[#1d1d1b]">Search Visibility</h3>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <label className="flex items-start justify-between gap-4 border border-black/5 bg-[#f8f6f3] p-4 text-[11px]"><span>Index</span><input type="checkbox" checked={data.allowIndex} onChange={event => updateField("allowIndex", event.target.checked)} /></label>
<label className="flex items-start justify-between gap-4 border border-black/5 bg-[#f8f6f3] p-4 text-[11px]"><span>Follow</span><input type="checkbox" checked={data.allowFollow} onChange={event => updateField("allowFollow", event.target.checked)} /></label>
<label className="flex items-start justify-between gap-4 border border-black/5 bg-[#f8f6f3] p-4 text-[11px]"><span>Large Image Preview</span><input type="checkbox" checked={data.allowLargePreview} onChange={event => updateField("allowLargePreview", event.target.checked)} /></label>
<label className="flex items-start justify-between gap-4 border border-black/5 bg-[#f8f6f3] p-4 text-[11px]"><span>Image Indexing</span><input type="checkbox" checked={data.allowImageIndex} onChange={event => updateField("allowImageIndex", event.target.checked)} /></label>
<label className="flex items-start justify-between gap-4 border border-black/5 bg-[#f8f6f3] p-4 text-[11px]"><span>Video Preview</span><input type="checkbox" checked={data.allowVideoPreview} onChange={event => updateField("allowVideoPreview", event.target.checked)} /></label>
          </div>
        </div>
        <div className="border-t border-black/5 pt-6">
          <label className="block text-[11px] font-medium">Schema Type<select value={data.schemaType} onChange={event => updateField("schemaType", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"><option value="">None</option><option value="AboutPage">AboutPage</option><option value="ProfilePage">ProfilePage</option><option value="WebPage">WebPage</option></select></label>
          <div className="mt-5"><label className="block text-[11px] font-medium text-[#1d1d1b]">Custom Schema JSON<textarea rows={4} value={data.customSchemaJson} onChange={event => updateField("customSchemaJson", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] resize-y leading-6 outline-none focus:border-black/30" /></label></div>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-black/5 pt-5"><p role="status" className="text-[11px] text-black/50">{message}</p><button type="button" onClick={handleSave} disabled={isPending} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white disabled:opacity-50">{isPending ? "Saving..." : "Save About SEO"}</button></div>
      </fieldset>
    </section>
  );
}
