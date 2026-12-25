"use client";

import { useState, useTransition } from "react";
import AdminImageUploader from "@/components/admin/media/AdminImageUploader";
import { saveAboutCta, type AdminAboutCtaContent } from "@/app/admin/(protected)/pages/about/actions";

export default function AboutCtaEditor({ initialData, initialEnabled = true }: { initialData: AdminAboutCtaContent; initialEnabled?: boolean }) {
  const [data, setData] = useState(initialData);
  const [enabled, setEnabled] = useState(initialEnabled);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  function updateField<K extends keyof AdminAboutCtaContent>(key: K, value: AdminAboutCtaContent[K]) { setData(current => ({ ...current, [key]: value })); }

  function handleSave() {
    setMessage("");
    startTransition(async () => {
      try { const result = await saveAboutCta(data, enabled); setMessage(result.message); }
      catch { setMessage("Could not save. Please try again."); }
    });
  }
  return (
    <section id="about-cta" className="border border-black/5 bg-white">
      <div className="border-b border-black/5 px-5 py-5">
        <h2 className="text-[18px] font-medium text-[#1d1d1b]">Contact CTA</h2>
        <p className="mt-1 text-[11px] leading-5 text-black/40">Edit the existing About page content.</p>
      </div>
      <fieldset disabled={isPending} className="space-y-5 p-5">
        <label className="flex items-center gap-2 text-[11px]"><input type="checkbox" checked={enabled} onChange={event => setEnabled(event.target.checked)} /> Show Section</label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Eyebrow<input type="text" value={data.eyebrow} onChange={event => updateField("eyebrow", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Heading<input type="text" value={data.heading} onChange={event => updateField("heading", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Button Text<input type="text" value={data.buttonText} onChange={event => updateField("buttonText", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Button URL<input type="text" value={data.buttonUrl} onChange={event => updateField("buttonUrl", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        <AdminImageUploader label="CTA Background Image" value={data.image} altValue={data.imageAlt} folder="about/cta" recommendedSize="1920 × 1080 px" ratio="16:9" onChange={url => updateField("image", url)} onAltChange={alt => updateField("imageAlt", alt)} />
        <div className="flex items-center justify-between gap-4 border-t border-black/5 pt-5">
          <p role="status" className="text-[11px] text-black/50">{message}</p>
          <button type="button" onClick={handleSave} disabled={isPending} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white disabled:opacity-50">{isPending ? "Saving..." : "Save Contact CTA"}</button>
        </div>
      </fieldset>
    </section>
  );
}
