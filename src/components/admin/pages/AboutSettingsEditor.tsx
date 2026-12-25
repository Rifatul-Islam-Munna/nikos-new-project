"use client";

import { useState, useTransition } from "react";
import { saveAboutSettings, type AdminAboutSettingsContent } from "@/app/admin/(protected)/pages/about/actions";

export default function AboutSettingsEditor({ initialData }: { initialData: AdminAboutSettingsContent }) {
  const [data, setData] = useState(initialData);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  function handleSave() {
    setMessage("");
    startTransition(async () => {
      try { const result = await saveAboutSettings(data); setMessage(result.message); }
      catch { setMessage("Could not save. Please try again."); }
    });
  }
  return (
    <section className="border border-black/5 bg-white">
      <div className="border-b border-black/5 px-5 py-5"><h2 className="text-[18px] font-medium text-[#1d1d1b]">Page Settings</h2><p className="mt-1 text-[11px] leading-5 text-black/40">General visibility and page-level controls.</p></div>
      <fieldset disabled={isPending} className="space-y-5 p-5">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <label className="flex cursor-pointer items-start justify-between gap-4 border border-black/5 bg-[#f8f6f3] p-4"><div><p className="text-[11px] font-medium text-[#1d1d1b]">Page Published</p><p className="mt-1 text-[10px] leading-5 text-black/40">Make the About page publicly visible.</p></div><input type="checkbox" checked={data.published} onChange={event => setData(current => ({ ...current, published: event.target.checked }))} className="mt-1" /></label>
          <label className="flex cursor-pointer items-start justify-between gap-4 border border-black/5 bg-[#f8f6f3] p-4"><div><p className="text-[11px] font-medium text-[#1d1d1b]">Show In Navigation</p><p className="mt-1 text-[10px] leading-5 text-black/40">Save this page&apos;s navigation preference. The global header remains managed separately.</p></div><input type="checkbox" checked={data.showInNav} onChange={event => setData(current => ({ ...current, showInNav: event.target.checked }))} className="mt-1" /></label>
        </div>
        <p className="text-[11px] text-black/40">Use Show Section in each editor to control section visibility, including the CTA.</p>
        <div className="flex items-center justify-between gap-4 border-t border-black/5 pt-5"><p role="status" className="text-[11px] text-black/50">{message}</p><button type="button" onClick={handleSave} disabled={isPending} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white disabled:opacity-50">{isPending ? "Saving..." : "Save Page Settings"}</button></div>
      </fieldset>
    </section>
  );
}
