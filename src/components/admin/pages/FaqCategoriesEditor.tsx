"use client";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveFaqCategory, archiveFaqCategory } from "@/app/admin/(protected)/faq/actions";

export type FaqCategory = { id: string; name: string; slug: string; sortOrder: number; status: "Published" | "Draft" | "Archived" };
const inputClass = "mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30";
export default function FaqCategoriesEditor({ categories }: { categories: FaqCategory[] }) {
  const [editing, setEditing] = useState<FaqCategory | null>(null);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  function run(action: () => Promise<{ success: boolean; message: string }>, close = false) {
    setMessage(""); startTransition(async () => {
      try { const result = await action(); setMessage(result.message); if (close && result.success) setOpen(false); router.refresh(); }
      catch { setMessage("Could not save category. Please try again."); }
    });
  }
  function save() {
    if (!formRef.current) return;
    const form = new FormData(formRef.current), text = (key: string) => String(form.get(key) ?? "");
    run(() => saveFaqCategory({ id: editing?.id, name: text("name"), slug: text("slug"), sortOrder: text("sortOrder"), status: text("status") }), true);
  }
  return <section className="mt-6 border border-black/5 bg-white">
    <div className="flex items-center justify-between gap-4 border-b border-black/5 p-5"><h2 className="text-[18px] font-medium">FAQ Categories</h2><button type="button" disabled={pending} onClick={() => { setEditing(null); setOpen(true); }} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] text-white">+ Add Category</button></div>
    <p role="status" className="px-5 pt-3 text-[12px]">{message}</p>
    <div className="divide-y divide-black/5">{categories.map(category => <div key={category.id} className="flex flex-wrap items-center justify-between gap-4 p-5 text-[12px]">
      <div><p className="font-medium">{category.name}</p><p className="mt-1 text-[10px] text-black/45">{category.slug} · Order {category.sortOrder} · {category.status}</p></div>
      <div className="flex gap-2"><button type="button" disabled={pending} onClick={() => { setEditing(category); setOpen(true); }} className="border border-black/10 bg-white px-3 py-2 text-[10px]">Edit Category</button><button type="button" disabled={pending || category.status === "Archived"} onClick={() => run(() => archiveFaqCategory(category.id))} className="border border-red-200 px-3 py-2 text-[10px] text-red-600 disabled:opacity-40">Archive Category</button></div>
    </div>)}</div>
    {open && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"><form ref={formRef} onSubmit={event => { event.preventDefault(); save(); }} role="dialog" aria-modal="true" aria-label={editing ? "Edit FAQ Category" : "Add FAQ Category"} className="max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-[#f3f0ec]">
      <div className="border-b border-black/5 bg-white px-5 py-4"><h2 className="text-[18px] font-medium">{editing ? "Edit FAQ Category" : "Add FAQ Category"}</h2></div>
      <p role="alert" className="px-5 pt-3 text-[12px]">{message}</p>
      <fieldset disabled={pending} className="space-y-5 p-5">
        <label className="block text-[11px] font-medium">Category Name<input name="name" required defaultValue={editing?.name} className={inputClass} /></label>
        <label className="block text-[11px] font-medium">Slug<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={editing?.slug} className={inputClass} /></label>
        <label className="block text-[11px] font-medium">Sort Order<input name="sortOrder" type="number" step="1" required defaultValue={editing?.sortOrder ?? 0} className={inputClass} /></label>
        <label className="block text-[11px] font-medium">Status<select name="status" defaultValue={editing?.status.toUpperCase() ?? "PUBLISHED"} className={inputClass}><option value="PUBLISHED">Published</option><option value="DRAFT">Draft</option><option value="ARCHIVED">Archived</option></select></label>
        <p className="text-[11px] text-black/45">Unpublished categories hide their questions publicly. Archive retains data and is blocked while unarchived FAQs are assigned.</p>
      </fieldset>
      <div className="flex justify-end gap-2 border-t border-black/5 bg-white p-5"><button type="button" disabled={pending} onClick={() => setOpen(false)} className="border border-black/10 px-4 py-2.5 text-[11px]">Cancel</button><button type="submit" disabled={pending} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] text-white disabled:opacity-50">{pending ? "Saving..." : "Save Category"}</button></div>
    </form></div>}
  </section>;
}
