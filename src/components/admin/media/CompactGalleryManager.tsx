"use client";

import { uploadAdminImage } from "@/lib/admin-image-upload";

import { useRef, useState, type ChangeEvent } from "react";
import type { GalleryImageInput } from "@/lib/portfolio-editor-data";

export default function CompactGalleryManager({ value, onChange, onUploadingChange, folder = "gallery", saveLabel = "portfolio" }: {
  value: GalleryImageInput[];
  onChange: (images: GalleryImageInput[]) => void;
  folder?: string;
  saveLabel?: string;
  onUploadingChange?: (uploading: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    setUploading(true); onUploadingChange?.(true); setMessage("");
    const added: GalleryImageInput[] = [];
    const errors: string[] = [];
    for (const file of files) {
      try {
        const url = await uploadAdminImage(file, folder);
        added.push({ imageUrl: url, altText: file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "), caption: "", linkUrl: "", linkTarget: "SAME_TAB" });
      } catch (error) { errors.push(`${file.name}: ${error instanceof Error ? error.message : "Upload failed."}`); }
    }
    onChange([...value, ...added]);
    setMessage(`${added.length} images uploaded. Save the ${saveLabel} to persist the gallery.${errors.length ? ` ${errors.join(" ")}` : ""}`);
    setUploading(false); onUploadingChange?.(false); event.target.value = "";
  }
  function update(key: "altText" | "caption", text: string) {
    onChange(value.map((image, index) => index === selected ? { ...image, [key]: text } : image));
  }
  function move(offset: number) {
    if (selected === null) return;
    const next = selected + offset;
    if (next < 0 || next >= value.length) return;
    const images = [...value]; [images[selected], images[next]] = [images[next], images[selected]];
    onChange(images); setSelected(next);
  }
  return (
    <section className="border border-black/5 bg-white">
      <div className="flex items-center justify-between gap-4 border-b border-black/5 p-5">
        <div><h2 className="text-[18px] font-medium">Masonry Gallery</h2><p className="mt-1 text-[11px] text-black/40">{value.length} images. Select a thumbnail to edit. Changes persist when you save.</p></div>
        <button type="button" disabled={uploading} onClick={() => input.current?.click()} className="bg-[#1d1d1b] px-4 py-2.5 text-[11px] text-white disabled:opacity-50">{uploading ? "Uploading..." : "Upload Images"}</button>
        <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={upload} />
      </div>
      <fieldset disabled={uploading} className="p-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {value.map((image, index) => <div key={image.id ?? image.imageUrl + index} className={`relative border ${selected === index ? "border-black" : "border-black/10"}`}>
            <button type="button" aria-label={`Edit gallery image ${index + 1}`} onClick={() => setSelected(index)} className="block w-full"><img src={image.imageUrl} alt={image.altText} className="aspect-square w-full object-cover" /></button>
            <button type="button" aria-label={`Remove gallery image ${index + 1}`} onClick={() => { onChange(value.filter((_, position) => position !== index)); setSelected(null); }} className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center bg-white text-sm">×</button>
          </div>)}
        </div>
        {selected !== null && value[selected] && <div className="mt-4 space-y-3 border border-black/10 bg-[#f8f6f3] p-4">
          <label className="block text-[11px]">Alt Text<input value={value[selected].altText} onChange={event => update("altText", event.target.value)} className="mt-1 w-full border border-black/10 bg-white px-3 py-2 text-[12px]" /></label>
          <label className="block text-[11px]">Caption<input value={value[selected].caption} onChange={event => update("caption", event.target.value)} className="mt-1 w-full border border-black/10 bg-white px-3 py-2 text-[12px]" /></label>
          <div className="flex gap-4 text-[11px]"><button type="button" disabled={selected === 0} onClick={() => move(-1)}>Move Up</button><button type="button" disabled={selected === value.length - 1} onClick={() => move(1)}>Move Down</button><button type="button" onClick={() => setSelected(null)}>Close</button></div>
        </div>}
        {message && <p role="status" className="mt-3 text-[11px]">{message}</p>}
        {!value.length && <p className="py-8 text-center text-[11px] text-black/40">No gallery images. Upload images to begin.</p>}
      </fieldset>
    </section>
  );
}
