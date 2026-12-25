"use client";

import { useState, useTransition } from "react";
import AdminImageUploader from "@/components/admin/media/AdminImageUploader";
import { defaultAboutSocialContent } from "@/lib/about-section-defaults";
import { saveAboutSocial, type AdminAboutSocialContent } from "@/app/admin/(protected)/pages/about/actions";

export default function AboutSocialEditor({ initialData, initialEnabled = true }: { initialData: AdminAboutSocialContent; initialEnabled?: boolean }) {
  const [data, setData] = useState(initialData);
  const [enabled, setEnabled] = useState(initialEnabled);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  function updateField<K extends keyof AdminAboutSocialContent>(key: K, value: AdminAboutSocialContent[K]) { setData(current => ({ ...current, [key]: value })); }

  function updateImage<K extends keyof AdminAboutSocialContent["images"][number]>(index: number, key: K, value: AdminAboutSocialContent["images"][number][K]) {
    setData(current => ({ ...current, images: current.images.map((image, position) => position === index ? { ...image, [key]: value } : image) }));
  }
  function moveImage(index: number, offset: number) {
    setData(current => {
      const images = [...current.images]; const target = index + offset;
      if (target < 0 || target >= images.length) return current;
      [images[index], images[target]] = [images[target], images[index]];
      return { ...current, images };
    });
  }

  function handleSave() {
    setMessage("");
    startTransition(async () => {
      try { const result = await saveAboutSocial(data, enabled); setMessage(result.message); }
      catch { setMessage("Could not save. Please try again."); }
    });
  }
  return (
    <section id="about-editorial-images" className="border border-black/5 bg-white">
      <div className="border-b border-black/5 px-5 py-5">
        <h2 className="text-[18px] font-medium text-[#1d1d1b]">Follow Gallery & Social Links</h2>
        <p className="mt-1 text-[11px] leading-5 text-black/40">Edit the existing About page content.</p>
      </div>
      <fieldset disabled={isPending} className="space-y-5 p-5">
        <label className="flex items-center gap-2 text-[11px]"><input type="checkbox" checked={enabled} onChange={event => setEnabled(event.target.checked)} /> Show Section</label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Heading<input type="text" value={data.heading} onChange={event => updateField("heading", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Instagram Label<input type="text" value={data.instagramLabel} onChange={event => updateField("instagramLabel", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Instagram URL<input type="text" value={data.instagramUrl} onChange={event => updateField("instagramUrl", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Facebook Label<input type="text" value={data.facebookLabel} onChange={event => updateField("facebookLabel", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Facebook URL<input type="text" value={data.facebookUrl} onChange={event => updateField("facebookUrl", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Email Label<input type="text" value={data.emailLabel} onChange={event => updateField("emailLabel", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium text-[#1d1d1b]">Email URL<input type="text" value={data.emailUrl} onChange={event => updateField("emailUrl", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        
        <div className="space-y-6">
          {data.images.map((image, index) => (
            <div key={index} className="space-y-4 border border-black/5 bg-[#f8f6f3] p-4">
              <div className="flex flex-wrap items-center gap-4 text-[11px]">
                <span>Image {index + 1}</span>
                <label><input type="checkbox" checked={image.enabled} onChange={event => updateImage(index, "enabled", event.target.checked)} /> Enabled</label>
                <button type="button" disabled={index === 0} onClick={() => moveImage(index, -1)}>Move Up</button>
                <button type="button" disabled={index === data.images.length - 1} onClick={() => moveImage(index, 1)}>Move Down</button>
                <button type="button" className="text-red-600" onClick={() => setData(current => ({ ...current, images: current.images.filter((_, position) => position !== index) }))}>Delete image</button>
              </div>
              <AdminImageUploader label={`Follow Image ${index + 1}`} value={image.image} altValue={image.imageAlt} folder="about/gallery" recommendedSize="1600 × 1200 px" ratio="4:3" onChange={url => updateImage(index, "image", url)} onAltChange={alt => updateImage(index, "imageAlt", alt)} />
              <label className="block text-[11px]">Image Link<input type="text" value={image.link} onChange={event => updateImage(index, "link", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
            </div>
          ))}
          <button type="button" className="border border-black/10 bg-white px-4 py-2 text-[11px]" onClick={() => setData(current => ({ ...current, images: [...current.images, { ...defaultAboutSocialContent.images[0] }] }))}>Add image</button>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-black/5 pt-5">
          <p role="status" className="text-[11px] text-black/50">{message}</p>
          <button type="button" onClick={handleSave} disabled={isPending} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white disabled:opacity-50">{isPending ? "Saving..." : "Save Follow Gallery & Social Links"}</button>
        </div>
      </fieldset>
    </section>
  );
}
