"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import AdminImageUploader from "@/components/admin/media/AdminImageUploader";
import { savePrivacyPage } from "@/app/admin/(protected)/pages/privacy-policy/actions";
import { saveTermsPage } from "@/app/admin/(protected)/pages/terms/actions";
import type { LegalEditorData, LegalKey } from "@/lib/legal-page-defaults";

const fieldClass = "mt-2 w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] leading-6 outline-none focus:border-black/30";
const buttonClass = "bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white disabled:opacity-50";
export default function LegalPageEditor({ pageKey, initialData }: { pageKey: LegalKey; initialData: LegalEditorData }) {
  const [data, setData] = useState(initialData), [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const name = pageKey === "privacy-policy" ? "Privacy Policy" : "Terms & Conditions";
  function save(section?: string) {
    setMessage(""); startTransition(async () => {
      try { const result = await (pageKey === "privacy-policy" ? savePrivacyPage : saveTermsPage)(data, section); setMessage(result.message); }
      catch { setMessage("Could not save. Please try again."); }
    });
  }
  const label = (key: string) => key.replace(/([A-Z])/g, " $1").replace(/^./, value => value.toUpperCase());
  const seo = (key: string, value: string | boolean) => setData(current => ({ ...current, seo: { ...current.seo, [key]: value } }));
  const sectionFields = (index: number, fields: Partial<LegalEditorData["sections"][number]>) => setData(current => ({ ...current, sections: current.sections.map((section, i) => i === index ? { ...section, ...fields } : section) }));
  return <div className="pb-20">
    <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
      <div><div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.15em] text-black/35"><Link href="/admin/pages" className="hover:text-black">Pages</Link><span>/</span><span>{name}</span></div><h1 className="mt-3 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">{name}</h1><p className="mt-2 max-w-3xl text-[13px] leading-6 text-black/45">Manage the existing legal wording, section visibility and SEO.</p></div>
      <div className="flex flex-wrap gap-2"><a href={`/${pageKey}`} target="_blank" rel="noreferrer" className="border border-black/10 bg-white px-4 py-2.5 text-[11px]">View Page</a><button type="button" disabled={pending} onClick={() => save()} className={buttonClass}>{pending ? "Saving..." : "Save Changes"}</button></div>
    </div>
    <p role="status" className="mb-4 text-[12px]">{message}</p>
    <fieldset disabled={pending} className="space-y-6">
      <section className="border border-black/5 bg-white"><Header title="Page Settings" /><div className="p-5"><label className="flex items-center justify-between border border-black/5 bg-[#f8f6f3] p-4 text-[11px]">Page Published<input type="checkbox" checked={data.published} onChange={event => setData(current => ({ ...current, published: event.target.checked }))} /></label></div></section>
      <section className="border border-black/5 bg-white"><Header title="Page Introduction" /><div className="space-y-5 p-5">{Object.entries(data.hero).map(([key, value]) => <label key={key} className="block text-[11px] font-medium">{label(key)}<textarea rows={key === "description" ? 4 : 1} value={value} onChange={event => setData(current => ({ ...current, hero: { ...current.hero, [key]: event.target.value } }))} className={fieldClass} /></label>)}<button type="button" onClick={() => save("hero")} className={buttonClass}>Save Introduction</button></div></section>
      {data.sections.map((section, index) => <section key={section.key} className="border border-black/5 bg-white"><Header title={section.title} /><div className="space-y-5 p-5">
        <label className="block text-[11px] font-medium">Section Title<input value={section.title} onChange={event => sectionFields(index, { title: event.target.value })} className={fieldClass} /></label>
        <label className="block text-[11px] font-medium">Content<textarea rows={10} value={section.body} onChange={event => sectionFields(index, { body: event.target.value })} className={fieldClass} /></label>
        <label className="flex items-center justify-between border border-black/5 bg-[#f8f6f3] p-4 text-[11px]">Show Section<input type="checkbox" checked={section.enabled} onChange={event => sectionFields(index, { enabled: event.target.checked })} /></label>
        <p className="text-[10px] leading-5 text-black/40">Separate paragraphs with a blank line. Links use [label](URL). Original section order is retained. The introduction section also controls the page header.</p>
        <button type="button" onClick={() => save(section.key)} className={buttonClass}>Save Section {index + 1}</button>
      </div></section>)}
      <section className="border border-black/5 bg-white"><Header title="SEO Settings" /><div className="space-y-5 p-5">
        {Object.entries(data.seo).filter(([key]) => !["ogImageUrl", "ogImageAlt", "twitterImageUrl", "twitterImageAlt"].includes(key)).map(([key, value]) => <label key={key} className="block text-[11px] font-medium">{label(key)}{typeof value === "boolean" ? <input type="checkbox" className="ml-3" checked={value} onChange={event => seo(key, event.target.checked)} /> : <textarea rows={key.toLowerCase().includes("description") ? 3 : 1} value={value} onChange={event => seo(key, event.target.value)} className={fieldClass} />}</label>)}
        <AdminImageUploader label="OG Image" value={data.seo.ogImageUrl} altValue={data.seo.ogImageAlt} folder={`${pageKey}/seo`} onChange={url => seo("ogImageUrl", url)} onAltChange={alt => seo("ogImageAlt", alt)} />
        <AdminImageUploader label="Twitter Image" value={data.seo.twitterImageUrl} altValue={data.seo.twitterImageAlt} folder={`${pageKey}/seo`} onChange={url => seo("twitterImageUrl", url)} onAltChange={alt => seo("twitterImageAlt", alt)} />
        <button type="button" onClick={() => save("seo")} className={buttonClass}>Save SEO</button>
      </div></section>
    </fieldset>
    <div className="mt-6 flex justify-end border border-black/5 bg-[#eee8e1] p-5"><button type="button" disabled={pending} onClick={() => save()} className={buttonClass}>{pending ? "Saving..." : `Save ${name}`}</button></div>
  </div>;
}
function Header({ title }: { title: string }) {
  return <div className="border-b border-black/5 px-5 py-5"><h2 className="text-[18px] font-medium text-[#1d1d1b]">{title}</h2><p className="mt-1 text-[11px] text-black/40">Edit existing page content without changing the public design.</p></div>;
}
