"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import AdminImageUploader from "@/components/admin/media/AdminImageUploader";
import { archiveAward, moveAward, saveAward, type listAwards } from "./actions";

type Award = Awaited<ReturnType<typeof listAwards>>[number];
type Result = { success: boolean; message: string };

export default function AwardsEditor({ awards }: { awards: Award[] }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Award | null>(null);
  const [logoUrl, setLogoUrl] = useState("");
  const [logoAlt, setLogoAlt] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function open(item: Award | null) {
    setEditing(item);
    setLogoUrl(item?.logoUrl ?? "");
    setLogoAlt(item?.logoAlt ?? "");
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
      } catch { setMessage("The award change could not be saved."); }
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    form.set("logoUrl", logoUrl);
    form.set("logoAlt", logoAlt);
    run(() => saveAward(editing?.id ?? null, form), true);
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
            Awards
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
            Manage award logos, recognition details, external links and display order.
          </p>
        </div>

        <button
          type="button"
          disabled={pending}
          onClick={() => open(null)}
          className="w-fit bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white"
        >
          + Add Award
        </button>
      </div>

      {!showForm && message && <p role="status" className="mb-4 text-[12px]">{message}</p>}

      {/* STATS */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Awards" value={String(awards.length)} />

        <StatCard
          label="Published"
          value={String(
            awards.filter((item) => item.status === "PUBLISHED").length
          )}
        />

        <StatCard
          label="Featured"
          value={String(
            awards.filter((item) => item.featured).length
          )}
        />

        <StatCard
          label="Draft"
          value={String(
            awards.filter((item) => item.status === "DRAFT").length
          )}
        />
      </div>

      {/* AWARD LIST */}
      <div className="overflow-hidden border border-black/5 bg-white">
        <div className="hidden grid-cols-[80px_100px_1.5fr_100px_1.2fr_100px_110px_170px] gap-4 border-b border-black/5 bg-[#f8f6f3] px-5 py-3 xl:grid">
          <Head>Order</Head>
          <Head>Logo</Head>
          <Head>Award</Head>
          <Head>Year</Head>
          <Head>URL</Head>
          <Head>Featured</Head>
          <Head>Status</Head>
          <Head align="right">Action</Head>
        </div>

        {!awards.length && <p className="p-5 text-[12px] text-black/55">No active awards.</p>}
        {awards.map((award, index) => (
          <div
            key={award.id}
            className="grid gap-4 border-b border-black/5 p-5 last:border-b-0 xl:grid-cols-[80px_100px_1.5fr_100px_1.2fr_100px_110px_170px] xl:items-center"
          >
            {/* ORDER */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-black/50">
                {award.sortOrder}
              </span>

              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  disabled={pending || index === 0} aria-label="Move award up"
                  onClick={() => run(() => moveAward(award.id, "up"))}
                  className="flex h-6 w-6 items-center justify-center border border-black/10 bg-white text-[10px] disabled:opacity-25"
                >
                  ↑
                </button>

                <button
                  type="button"
                  disabled={pending || index === awards.length - 1} aria-label="Move award down"
                  onClick={() => run(() => moveAward(award.id, "down"))}
                  className="flex h-6 w-6 items-center justify-center border border-black/10 bg-white text-[10px] disabled:opacity-25"
                >
                  ↓
                </button>
              </div>
            </div>

            {/* LOGO */}
            <div className="flex h-[70px] w-[90px] items-center justify-center overflow-hidden border border-black/5 bg-[#f8f6f3] p-2">
              {award.logoUrl && <img
                src={award.logoUrl}
                alt={award.logoAlt || award.name}
                className="max-h-full max-w-full object-contain"
              />}
            </div>

            {/* NAME */}
            <div>
              <p className="text-[12px] font-medium text-[#1d1d1b]">
                {award.name}
              </p>
            </div>

            {/* YEAR */}
            <span className="text-[11px] text-black/50">
              {award.year}
            </span>

            {/* URL */}
            <div>
              {award.websiteUrl && /^https?:\/\//i.test(award.websiteUrl) ? (
                <a
                  href={award.websiteUrl}
                  target={award.linkTarget === "NEW_TAB" ? "_blank" : "_self"}
                  rel={award.noFollow ? "noopener noreferrer nofollow" : "noopener noreferrer"}
                  className="block truncate text-[10px] text-black/45 underline underline-offset-2"
                >
                  {award.websiteUrl}
                </a>
              ) : (
                <span className="text-[10px] text-black/25">
                  No URL
                </span>
              )}
            </div>

            {/* FEATURED */}
            <span
              className={`inline-flex w-fit px-2 py-1 text-[9px] ${
                award.featured
                  ? "bg-[#1d1d1b] text-white"
                  : "bg-[#f3f0ec] text-black/45"
              }`}
            >
              {award.featured ? "Featured" : "Normal"}
            </span>

            {/* STATUS */}
            <span className="inline-flex w-fit border border-black/5 bg-[#f3f0ec] px-2 py-1 text-[9px] text-black/55">
              {award.status === "PUBLISHED" ? "Published" : "Draft"}
            </span>

            {/* ACTION */}
            <div className="flex flex-wrap justify-start gap-2 xl:justify-end">
              <button
                type="button"
                disabled={pending}
                onClick={() => open(award)}
                className="border border-black/10 bg-white px-3 py-2 text-[10px]"
              >
                Edit
              </button>

              <button
                type="button"
                disabled={pending}
                onClick={() => run(() => archiveAward(award.id))}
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
          Standalone Awards
        </p>

        <p className="mt-2 max-w-3xl text-[11px] leading-5 text-black/45">
          These awards are managed separately from the Home and About pages.
        </p>
      </div>

      {/* MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={submit} className="max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-[#f3f0ec]">
            <div className="flex items-center justify-between border-b border-black/5 bg-white px-5 py-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.15em] text-black/35">
                  Award
                </p>

                <h2 className="mt-1 text-[18px] font-medium text-[#1d1d1b]">
                  {editing ? "Edit Award" : "Add Award"}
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
              <Field
                name="name" required maxLength={160}
                label="Award Name"
                defaultValue={editing?.name}
                placeholder="Wedding Photography Award"
              />

              <div className="grid gap-5 md:grid-cols-2">
                <Field
                  name="year" maxLength={4}
                  label="Year"
                  defaultValue={editing?.year ?? ""}
                  placeholder="2026"
                />

                <Field
                  name="sortOrder" required maxLength={12}
                  label="Sort Order"
                  defaultValue={
                    editing ? String(editing.sortOrder) : "0"
                  }
                />
              </div>

              <AdminImageUploader label="Award Logo" folder="awards" recommendedSize="600 × 400 px"
                value={logoUrl} altValue={logoAlt} onChange={setLogoUrl} onAltChange={setLogoAlt} />

              <Field
                name="websiteUrl" maxLength={2048}
                label="Award / Organization URL"
                defaultValue={editing?.websiteUrl ?? ""}
                placeholder="https://..."
              />

              <div className="grid gap-5 md:grid-cols-2">
                <SelectField
                  name="status" label="Status"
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

                <SelectField
                  name="linkTarget" label="Link Target"
                  defaultValue={editing?.linkTarget ?? "NEW_TAB"}
                  options={[
                    {
                      label: "Open in New Tab",
                      value: "NEW_TAB",
                    },
                    {
                      label: "Open in Same Tab",
                      value: "SAME_TAB",
                    },
                  ]}
                />
              </div>

              <ToggleField
                name="featured" label="Featured"
                description="Mark this award as featured in the standalone collection."
                defaultChecked={editing?.featured ?? true}
              />

              <ToggleField
                name="noFollow" label="Nofollow External Link"
                description="Add rel=nofollow to the external award link."
                defaultChecked={editing?.noFollow ?? false}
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
                {editing ? "Update Award" : "Create Award"}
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

      <input name={name} required={required} maxLength={maxLength}
        type="text"
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
      />
    </div>
  );
}

function SelectField({
  name, label,
  defaultValue,
  options,
}: {
  name: string; label: string;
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

      <select name={name}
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
  name, label,
  description,
  defaultChecked = false,
}: {
  name: string; label: string;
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

      <input name={name}
        type="checkbox"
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
