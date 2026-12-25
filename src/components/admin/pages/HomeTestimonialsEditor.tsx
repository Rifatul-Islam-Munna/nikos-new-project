"use client";

import { useState, useTransition } from "react";
import { saveHomeTestimonials, type AdminTestimonialsContent } from "@/app/admin/(protected)/pages/home/actions";

export default function HomeTestimonialsEditor({ initialData }: { initialData: AdminTestimonialsContent }) {
  const [data, setData] = useState(initialData);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function updateField<K extends keyof AdminTestimonialsContent>(key: K, value: AdminTestimonialsContent[K]) {
    setData(current => ({ ...current, [key]: value }));
  }

  function updateItem<K extends keyof AdminTestimonialsContent["items"][number]>(index: number, key: K, value: AdminTestimonialsContent["items"][number][K]) {
    setData(current => ({ ...current, items: current.items.map((item, position) => position === index ? { ...item, [key]: value } : item) }));
  }

  function moveItem(index: number, direction: number) {
    setData(current => {
      const items = [...current.items];
      const target = index + direction;
      if (target < 0 || target >= items.length) return current;
      [items[index], items[target]] = [items[target], items[index]];
      return { ...current, items };
    });
  }

  function handleSave() {
    setMessage("");
    startTransition(async () => {
      try {
        const result = await saveHomeTestimonials(data);
        setMessage(result.message);
      } catch {
        setMessage("Could not save. Please try again.");
      }
    });
  }

  return (
    <section className="border border-black/5 bg-white">
      <div className="flex items-start gap-4 border-b border-black/5 px-5 py-5">
        <span className="text-[11px] text-black/30">08</span>
        <div><h2 className="text-[17px] font-medium text-[#1d1d1b]">Testimonials</h2><p className="mt-1 text-[11px] text-black/40">Manage homepage content, order and enabled items.</p></div>
      </div>
      <fieldset disabled={isPending} className="space-y-6 p-5">
        <div className="grid gap-5 lg:grid-cols-2">
            <label className="block text-[11px] font-medium text-[#1d1d1b]">Eyebrow<input type="text" value={data.eyebrow} onChange={event => updateField("eyebrow", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30" /></label>
            <label className="block text-[11px] font-medium text-[#1d1d1b]">Heading<input type="text" value={data.heading} onChange={event => updateField("heading", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30" /></label>
        </div>
          <div className="space-y-5">
            
            {data.items.map((item, index) => (
              <div key={index} className="space-y-5 border border-black/10 bg-[#f8f6f3] p-5">
                <div className="flex flex-wrap items-center gap-3 text-[11px]">
                  <span>Item {index + 1}</span>
                  <label><input type="checkbox" checked={item.enabled !== false} onChange={event => updateItem(index, "enabled", event.target.checked)} /> Enabled</label>
                  <button type="button" disabled={index === 0} onClick={() => moveItem(index, -1)}>Move Up</button>
                  <button type="button" disabled={index === data.items.length - 1} onClick={() => moveItem(index, 1)}>Move Down</button>
                  <button type="button" className="text-red-600" onClick={() => setData(current => ({ ...current, items: current.items.filter((_, position) => position !== index) }))}>Delete item</button>
                </div>
                <div className="grid gap-5 md:grid-cols-2"><label className="block text-[11px] font-medium text-[#1d1d1b]">Quote<textarea rows={4} value={item.quote} onChange={event => updateItem(index, "quote", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30" /></label>
<label className="block text-[11px] font-medium text-[#1d1d1b]">Name<input type="text" value={item.name} onChange={event => updateItem(index, "name", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30" /></label>
<label className="block text-[11px] font-medium text-[#1d1d1b]">Location<input type="text" value={item.location} onChange={event => updateItem(index, "location", event.target.value)} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30" /></label></div>
                
              </div>
            ))}
            <button type="button" className="border border-black/10 px-4 py-2 text-[11px]" onClick={() => setData(current => ({ ...current, items: [...current.items, {"quote":"","name":"","location":"","enabled":true}] }))}>Add item</button>
          </div>
        <div className="flex items-center justify-between gap-3 border-t border-black/5 pt-5">
          <p role="status" className="text-[11px] text-black/50">{message}</p>
          <button type="button" onClick={handleSave} disabled={isPending} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white disabled:opacity-50">{isPending ? "Saving..." : "Save Testimonials"}</button>
        </div>
      </fieldset>
    </section>
  );
}
