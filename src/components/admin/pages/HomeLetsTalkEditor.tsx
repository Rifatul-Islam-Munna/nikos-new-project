"use client";

import { useState, useTransition } from "react";
import AdminImageUploader from "@/components/admin/media/AdminImageUploader";
import { saveHomeLetsTalk, type AdminLetsTalkContent } from "@/app/admin/(protected)/pages/home/actions";

export default function HomeLetsTalkEditor({ initialData }: { initialData: AdminLetsTalkContent }) {
  const [data, setData] = useState(initialData);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function updateField<K extends keyof AdminLetsTalkContent>(key: K, value: AdminLetsTalkContent[K]) {
    setData(current => ({ ...current, [key]: value }));
  }

  function handleSave() {
    setMessage("");
    startTransition(async () => {
      try {
        const result = await saveHomeLetsTalk(data);
        setMessage(result.message);
      } catch {
        setMessage("Could not save. Please try again.");
      }
    });
  }

  return (
    <section className="border border-black/5 bg-white">
      <div className="flex items-start gap-4 border-b border-black/5 px-5 py-5">
        <span className="text-[11px] text-black/30">10</span>
        <div><h2 className="text-[17px] font-medium text-[#1d1d1b]">Let&apos;s Talk CTA</h2><p className="mt-1 text-[11px] text-black/40">Manage homepage content.</p></div>
      </div>
      <fieldset disabled={isPending} className="space-y-6 p-5">
        <div className="grid gap-5 lg:grid-cols-2">
            <label className="block text-[11px] font-medium text-[#1d1d1b]">Eyebrow<input type="text" value={data.eyebrow} onChange={event => updateField("eyebrow", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30" /></label>
            <label className="block text-[11px] font-medium text-[#1d1d1b]">Heading<input type="text" value={data.heading} onChange={event => updateField("heading", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30" /></label>
            <label className="block text-[11px] font-medium text-[#1d1d1b]">Button Text<input type="text" value={data.buttonText} onChange={event => updateField("buttonText", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30" /></label>
            <label className="block text-[11px] font-medium text-[#1d1d1b]">Button URL<input type="text" value={data.buttonUrl} onChange={event => updateField("buttonUrl", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30" /></label>
<AdminImageUploader label="Let's Talk CTA Image" value={data.image} altValue={data.imageAlt} folder="home/lets-talk" onChange={url => updateField("image", url)} onAltChange={alt => updateField("imageAlt", alt)} />
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-black/5 pt-5">
          <p role="status" className="text-[11px] text-black/50">{message}</p>
          <button type="button" onClick={handleSave} disabled={isPending} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white disabled:opacity-50">{isPending ? "Saving..." : "Save Let's Talk CTA"}</button>
        </div>
      </fieldset>
    </section>
  );
}
