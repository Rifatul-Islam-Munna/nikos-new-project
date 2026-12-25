"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import AdminImageUploader from "@/components/admin/media/AdminImageUploader";
import { archiveTestimonial, moveTestimonial, saveTestimonial, type listTestimonials } from "./actions";

type Testimonial = Awaited<ReturnType<typeof listTestimonials>>[number];
type Result = { success: boolean; message: string };

export default function TestimonialsEditor({ testimonials }: { testimonials: Testimonial[] }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function open(item: Testimonial | null) {
    setEditing(item);
    setImageUrl(item?.imageUrl ?? "");
    setImageAlt(item?.imageAlt ?? "");
    setMessage("");
    setShowForm(true);
  }

  function run(action: () => Promise<Result>, close = false) {
    if (pending) return;
    setMessage("");
    startTransition(async () => {
      try {
        const result = await action();
        setMessage(result.message);
        if (result.success) {
          if (close) setShowForm(false);
          router.refresh();
        }
      } catch { setMessage("The testimonial change could not be saved."); }
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    form.set("imageUrl", imageUrl);
    form.set("imageAlt", imageAlt);
    run(() => saveTestimonial(editing?.id ?? null, form), true);
  }

  return (
    <div className="pb-20">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
            Content
          </p>

          <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            Testimonials
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
            Manage client testimonials, photos, homepage visibility and display
            order.
          </p>
        </div>

        <button
          type="button"
          disabled={pending}
          onClick={() => open(null)}
          className="w-fit bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white"
        >
          + Add Testimonial
        </button>
      </div>

      {!showForm && message && <p role="status" className="mb-4 text-[12px]">{message}</p>}

      {/* STATS */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Testimonials"
          value={String(testimonials.length)}
        />

        <StatCard
          label="Published"
          value={String(
            testimonials.filter(
              (item) => item.status === "PUBLISHED"
            ).length
          )}
        />

        <StatCard
          label="Featured"
          value={String(
            testimonials.filter((item) => item.featured).length
          )}
        />

        <StatCard
          label="Draft"
          value={String(
            testimonials.filter(
              (item) => item.status === "DRAFT"
            ).length
          )}
        />
      </div>

      {/* TABLE */}
      <div className="overflow-hidden border border-black/5 bg-white">
        <div className="hidden grid-cols-[80px_90px_1.1fr_1.8fr_100px_110px_170px] gap-4 border-b border-black/5 bg-[#f8f6f3] px-5 py-3 xl:grid">
          <Head>Order</Head>
          <Head>Photo</Head>
          <Head>Client</Head>
          <Head>Testimonial</Head>
          <Head>Featured</Head>
          <Head>Status</Head>
          <Head align="right">Action</Head>
        </div>

        {!testimonials.length && <p className="p-5 text-[12px] text-black/55">No active testimonials.</p>}
        {testimonials.map((item, index) => (
          <div
            key={item.id}
            className="grid gap-4 border-b border-black/5 p-5 last:border-b-0 xl:grid-cols-[80px_90px_1.1fr_1.8fr_100px_110px_170px] xl:items-center"
          >
            {/* ORDER */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-black/50">
                {item.sortOrder}
              </span>

              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  disabled={pending || index === 0}
                  aria-label="Move testimonial up"
                  onClick={() => run(() => moveTestimonial(item.id, "up"))}
                  className="flex h-6 w-6 items-center justify-center border border-black/10 bg-white text-[10px] disabled:opacity-25"
                >
                  ↑
                </button>

                <button
                  type="button"
                  disabled={pending || index === testimonials.length - 1}
                  aria-label="Move testimonial down"
                  onClick={() => run(() => moveTestimonial(item.id, "down"))}
                  className="flex h-6 w-6 items-center justify-center border border-black/10 bg-white text-[10px] disabled:opacity-25"
                >
                  ↓
                </button>
              </div>
            </div>

            {/* IMAGE */}
            <div className="h-[72px] w-[72px] overflow-hidden bg-[#eeeae5]">
              {item.imageUrl && <img
                src={item.imageUrl}
                alt={item.imageAlt || item.clientName}
                className="h-full w-full object-cover"
              />}
            </div>

            {/* CLIENT */}
            <div>
              <p className="text-[12px] font-medium text-[#1d1d1b]">
                {item.clientName}
              </p>

              <p className="mt-1 text-[10px] text-black/35">
                {item.location}
              </p>
            </div>

            {/* TEXT */}
            <p className="line-clamp-3 text-[10px] leading-5 text-black/45">
              “{item.testimonial}”
            </p>

            {/* FEATURED */}
            <span
              className={`inline-flex w-fit px-2 py-1 text-[9px] ${
                item.featured
                  ? "bg-[#1d1d1b] text-white"
                  : "bg-[#f3f0ec] text-black/45"
              }`}
            >
              {item.featured ? "Featured" : "Normal"}
            </span>

            {/* STATUS */}
            <span className="inline-flex w-fit border border-black/5 bg-[#f3f0ec] px-2 py-1 text-[9px] text-black/55">
              {item.status === "PUBLISHED" ? "Published" : "Draft"}
            </span>

            {/* ACTION */}
            <div className="flex flex-wrap justify-start gap-2 xl:justify-end">
              <button
                type="button"
                disabled={pending}
                onClick={() => open(item)}
                className="border border-black/10 bg-white px-3 py-2 text-[10px]"
              >
                Edit
              </button>

              <button
                type="button"
                disabled={pending}
                onClick={() => run(() => archiveTestimonial(item.id))}
                className="border border-red-200 bg-white px-3 py-2 text-[10px] text-red-600"
              >
                Archive
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* INFO */}
      <div className="mt-5 border border-black/5 bg-[#eee8e1] p-5">
        <p className="text-[11px] font-medium text-[#1d1d1b]">
          Homepage Testimonials
        </p>

        <p className="mt-2 max-w-3xl text-[11px] leading-5 text-black/45">
          These records are separate from the homepage carousel. Sort order controls this list.
        </p>
      </div>

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={submit} className="max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-[#f3f0ec]">
            <div className="flex items-center justify-between border-b border-black/5 bg-white px-5 py-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.15em] text-black/35">
                  Testimonial
                </p>

                <h2 className="mt-1 text-[18px] font-medium text-[#1d1d1b]">
                  {editing
                    ? "Edit Testimonial"
                    : "Add Testimonial"}
                </h2>
              </div>

              <button
                type="button"
                disabled={pending}
                onClick={() => setShowForm(false)}
                className="flex h-9 w-9 items-center justify-center border border-black/10 bg-white"
              >
                ×
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="grid gap-5 md:grid-cols-2">
                <Field
                  name="clientName" required maxLength={160}
                  label="Client / Couple Name"
                  defaultValue={editing?.clientName}
                  placeholder="Konstantinos & Georgia"
                />

                <Field
                  name="location" maxLength={300}
                  label="Location"
                  defaultValue={editing?.location ?? ""}
                  placeholder="Thessaloniki, Greece"
                />
              </div>

              <TextArea
                label="Testimonial"
                defaultValue={editing?.testimonial}
                rows={7}
                placeholder="Write testimonial..."
              />

              <AdminImageUploader label="Client Photo" folder="testimonials" recommendedSize="1000 × 1000 px" ratio="1:1"
                value={imageUrl} altValue={imageAlt} onChange={setImageUrl} onAltChange={setImageAlt} />

              <div className="grid gap-5 md:grid-cols-2">
                <Field
                  name="sortOrder" required maxLength={12}
                  label="Sort Order"
                  defaultValue={
                    editing ? String(editing.sortOrder) : "0"
                  }
                />

                <SelectField
                  label="Status"
                  defaultValue={
                    editing?.status || "PUBLISHED"
                  }
                  options={[
                    {
                      label: "Published",
                      value: "PUBLISHED",
                    },
                    {
                      label: "Draft",
                      value: "DRAFT",
                    },
                  ]}
                />
              </div>

              <ToggleField
                label="Featured Testimonial"
                description="Mark this testimonial as featured in the standalone collection."
                defaultChecked={editing?.featured || false}
              />
            </div>

            {message && <p role="status" className="px-5 pb-3 text-[12px]">{message}</p>}
            <div className="flex justify-end gap-2 border-t border-black/5 bg-white p-5">
              <button
                type="button"
                disabled={pending}
                onClick={() => setShowForm(false)}
                className="border border-black/10 bg-white px-4 py-2.5 text-[11px]"
              >
                Cancel
              </button>

              <button
                type="submit" disabled={pending}
                className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white disabled:opacity-50"
              >
                {editing
                  ? "Update Testimonial"
                  : "Create Testimonial"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="border border-black/5 bg-white p-5">
      <p className="text-[10px] uppercase tracking-[0.14em] text-black/35">
        {label}
      </p>

      <p className="mt-3 text-[26px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
        {value}
      </p>
    </div>
  );
}

function Field({
  name, required, maxLength, label,
  defaultValue,
  placeholder,
}: {
  name: string; required?: boolean; maxLength?: number; label: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <input
        name={name} required={required} maxLength={maxLength}
        type="text"
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
      />
    </div>
  );
}

function TextArea({
  label,
  defaultValue,
  placeholder,
  rows = 4,
}: {
  label: string;
  defaultValue?: string;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <textarea
        name="testimonial" required maxLength={10000}
        rows={rows}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] leading-6 outline-none focus:border-black/30"
      />
    </div>
  );
}

function SelectField({
  label,
  defaultValue,
  options,
}: {
  label: string;
  defaultValue: string;
  options: Array<{
    label: string;
    value: string;
  }>;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <select
        name="status"
        defaultValue={defaultValue}
        className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function ToggleField({
  label,
  description,
  defaultChecked = false,
}: {
  label: string;
  description: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 border border-black/5 bg-white p-4">
      <div>
        <p className="text-[11px] font-medium text-[#1d1d1b]">
          {label}
        </p>

        <p className="mt-1 text-[10px] leading-5 text-black/40">
          {description}
        </p>
      </div>

      <input
        type="checkbox" name="featured"
        defaultChecked={defaultChecked}
        className="mt-1"
      />
    </label>
  );
}

function Head({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <div
      className={`text-[10px] font-medium uppercase tracking-[0.14em] text-black/35 ${
        align === "right" ? "text-right" : ""
      }`}
    >
      {children}
    </div>
  );
}