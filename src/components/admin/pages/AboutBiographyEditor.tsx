"use client";

import { useState, useTransition } from "react";
import { saveAboutBiography, type AdminAboutBiographyContent } from "@/app/admin/(protected)/pages/about/actions";

export default function AboutBiographyEditor({ initialData, initialEnabled = true }: { initialData: AdminAboutBiographyContent; initialEnabled?: boolean }) {
  const [data, setData] = useState(initialData);
  const [enabled, setEnabled] = useState(initialEnabled);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  function updateField<K extends keyof AdminAboutBiographyContent>(key: K, value: AdminAboutBiographyContent[K]) { setData(current => ({ ...current, [key]: value })); }

  function handleSave() {
    setMessage("");
    startTransition(async () => {
      try { const result = await saveAboutBiography(data, enabled); setMessage(result.message); }
      catch { setMessage("Could not save. Please try again."); }
    });
  }
  return (
    <section id="about-biography" className="border border-black/5 bg-white">
      <div className="border-b border-black/5 px-5 py-5">
        <h2 className="text-[18px] font-medium text-[#1d1d1b]">Personal Introduction</h2>
        <p className="mt-1 text-[11px] leading-5 text-black/40">Edit the existing About page content.</p>
      </div>
      <fieldset disabled={isPending} className="space-y-5 p-5">
        <label className="flex items-center gap-2 text-[11px]"><input type="checkbox" checked={enabled} onChange={event => setEnabled(event.target.checked)} /> Show Section</label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Heading Line 1<input type="text" value={data.headingLine1} onChange={event => updateField("headingLine1", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Heading Line 2<input type="text" value={data.headingLine2} onChange={event => updateField("headingLine2", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Paragraph 1<textarea rows={5} value={data.paragraph1} onChange={event => updateField("paragraph1", event.target.value)} className="mt-2 w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] leading-6 outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Paragraph 2<textarea rows={5} value={data.paragraph2} onChange={event => updateField("paragraph2", event.target.value)} className="mt-2 w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] leading-6 outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Paragraph 3<textarea rows={5} value={data.paragraph3} onChange={event => updateField("paragraph3", event.target.value)} className="mt-2 w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] leading-6 outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Paragraph 4<textarea rows={5} value={data.paragraph4} onChange={event => updateField("paragraph4", event.target.value)} className="mt-2 w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] leading-6 outline-none focus:border-black/30" /></label>
        
        <div className="flex items-center justify-between gap-4 border-t border-black/5 pt-5">
          <p role="status" className="text-[11px] text-black/50">{message}</p>
          <button type="button" onClick={handleSave} disabled={isPending} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white disabled:opacity-50">{isPending ? "Saving..." : "Save Personal Introduction"}</button>
        </div>
      </fieldset>
    </section>
  );
}
