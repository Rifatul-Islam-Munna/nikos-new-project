"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveFaq, archiveFaq, moveFaq as persistMoveFaq } from "@/app/admin/(protected)/faq/actions";
import FaqCategoriesEditor, { type FaqCategory } from "./FaqCategoriesEditor";

type FaqItem = {
  id: string;
  question: string;
  answer: string;
  category: string;
  categoryId: string;
  sortOrder: number;
  status: "Published" | "Draft" | "Archived";
};

export default function FaqEditor({ initialFaqs, categories }: { initialFaqs: FaqItem[]; categories: FaqCategory[] }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<FaqItem | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const faqs = initialFaqs.filter(item => (!search || `${item.question} ${item.answer}`.toLowerCase().includes(search.toLowerCase())) && (!categoryFilter || item.categoryId === categoryFilter) && (!statusFilter || item.status === statusFilter));
  const movableFaqs = initialFaqs.filter(item => item.status !== "Archived");
  const run = (action: () => Promise<{ success: boolean; message: string }>) => {
    setMessage(""); startTransition(async () => { try { const result = await action(); setMessage(result.message); router.refresh(); } catch { setMessage("Could not save. Please try again."); } });
  };
  const deleteFaq = (id: string) => run(() => archiveFaq(id));
  const moveFaq = (id: string, direction: "up" | "down") => run(() => persistMoveFaq(id, direction));
  const save = () => {
    if (!formRef.current) return;
    const form = new FormData(formRef.current), text = (name: string) => String(form.get(name) ?? "");
    run(async () => { const result = await saveFaq({ id: editing?.id, question: text("question"), answer: text("answer"), categoryId: text("category"), sortOrder: text("sortOrder"), status: text("status").toUpperCase() }); if (result.success) setShowForm(false); return result; });
  };

  return (
    <div className="pb-20">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
            Content
          </p>

          <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            FAQ
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
            Manage frequently asked questions, display order, categories and
            publication status.
          </p>
        </div>

        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            setMessage("");
            setEditing(null);
            setShowForm(true);
          }}
          className="w-fit bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white"
        >
          + Add FAQ
        </button>
      </div>

      <p role="status" className="mb-4 text-[12px]">{message}</p>
      <fieldset disabled={isPending}>
      {/* STATS */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total FAQ" value={String(initialFaqs.length)} />
        <StatCard
          label="Published"
          value={String(
            initialFaqs.filter((item) => item.status === "Published").length
          )}
        />
        <StatCard
          label="Draft"
          value={String(
            initialFaqs.filter((item) => item.status === "Draft").length
          )}
        />
        <StatCard
          label="Categories"
          value={String(categories.length)}
        />
      </div>

      {/* FILTERS */}
      <div className="mb-5 border border-black/5 bg-white p-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_200px_180px]">
          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Search
            </label>

            <input
              type="text"
              placeholder="Search FAQ..."
              aria-label="Search FAQ" value={search} onChange={event => setSearch(event.target.value)}
              className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
            />
          </div>

          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Category
            </label>

            <select aria-label="Category filter" value={categoryFilter} onChange={event => setCategoryFilter(event.target.value)} className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none">
              <option value="">All Categories</option>
              {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Status
            </label>

            <select aria-label="Status filter" value={statusFilter} onChange={event => setStatusFilter(event.target.value)} className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none">
              <option value="">All Status</option>
              <option>Published</option>
              <option>Draft</option>
              <option>Archived</option>
            </select>
          </div>
        </div>
      </div>

      {/* FAQ LIST */}
      <div className="overflow-hidden border border-black/5 bg-white">
        <div className="hidden grid-cols-[70px_1.4fr_1.8fr_140px_110px_170px] gap-4 border-b border-black/5 bg-[#f8f6f3] px-5 py-3 xl:grid">
          <Head>Order</Head>
          <Head>Question</Head>
          <Head>Answer</Head>
          <Head>Category</Head>
          <Head>Status</Head>
          <Head align="right">Action</Head>
        </div>

        {faqs.map((faq) => (
          <div
            key={faq.id}
            className="grid gap-4 border-b border-black/5 p-5 last:border-b-0 xl:grid-cols-[70px_1.4fr_1.8fr_140px_110px_170px] xl:items-center"
          >
            {/* ORDER */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-black/50">
                {faq.sortOrder}
              </span>

              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  aria-label={`Move ${faq.question} up`}
                  disabled={isPending || !!search || !!categoryFilter || !!statusFilter || faq.status === "Archived" || faq.id === movableFaqs[0]?.id}
                  onClick={() => moveFaq(faq.id, "up")}
                  className="flex h-6 w-6 items-center justify-center border border-black/10 bg-white text-[10px] disabled:opacity-25"
                >
                  ↑
                </button>

                <button
                  type="button"
                  aria-label={`Move ${faq.question} down`}
                  disabled={isPending || !!search || !!categoryFilter || !!statusFilter || faq.status === "Archived" || faq.id === movableFaqs[movableFaqs.length - 1]?.id}
                  onClick={() => moveFaq(faq.id, "down")}
                  className="flex h-6 w-6 items-center justify-center border border-black/10 bg-white text-[10px] disabled:opacity-25"
                >
                  ↓
                </button>
              </div>
            </div>

            {/* QUESTION */}
            <div>
              <p className="text-[12px] font-medium leading-5 text-[#1d1d1b]">
                {faq.question}
              </p>
            </div>

            {/* ANSWER */}
            <p className="line-clamp-3 text-[10px] leading-5 text-black/45">
              {faq.answer}
            </p>

            {/* CATEGORY */}
            <span className="w-fit border border-black/5 bg-[#f3f0ec] px-2 py-1 text-[9px] text-black/55">
              {faq.category}
            </span>

            {/* STATUS */}
            <span
              className={`inline-flex w-fit px-2 py-1 text-[9px] ${
                faq.status === "Published"
                  ? "bg-[#1d1d1b] text-white"
                  : "bg-[#f3f0ec] text-black/45"
              }`}
            >
              {faq.status}
            </span>

            {/* ACTIONS */}
            <div className="flex flex-wrap justify-start gap-2 xl:justify-end">
              <button
                type="button"
                onClick={() => {
                  setMessage("");
                  setEditing(faq);
                  setShowForm(true);
                }}
                className="border border-black/10 bg-white px-3 py-2 text-[10px]"
              >
                Edit
              </button>

              <button
                type="button"
                disabled={isPending || faq.status === "Archived"}
                onClick={() => deleteFaq(faq.id)}
                className="border border-red-200 bg-white px-3 py-2 text-[10px] text-red-600"
              >
                Archive
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* SCHEMA INFO */}
      <div className="mt-5 border border-black/5 bg-[#eee8e1] p-5">
        <p className="text-[11px] font-medium text-[#1d1d1b]">
          FAQPage Schema
        </p>

        <p className="mt-2 max-w-3xl text-[11px] leading-5 text-black/45">
          Publicly visible FAQ items generate FAQPage structured data from PostgreSQL. Archived questions remain stored and can be restored using Edit.
        </p>
      </div>

      </fieldset>
      <FaqCategoriesEditor categories={categories} />

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <form ref={formRef} onSubmit={event => { event.preventDefault(); save(); }} role="dialog" aria-modal="true" aria-label={editing ? "Edit FAQ" : "Add FAQ"} className="max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-[#f3f0ec]">
            <div className="flex items-center justify-between border-b border-black/5 bg-white px-5 py-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.15em] text-black/35">
                  FAQ
                </p>

                <h2 className="mt-1 text-[18px] font-medium text-[#1d1d1b]">
                  {editing ? "Edit FAQ" : "Add FAQ"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex h-9 w-9 items-center justify-center border border-black/10 bg-white"
              >
                ×
              </button>
            </div>

            <p role="alert" className="px-5 pt-3 text-[12px]">{message}</p>
            <fieldset disabled={isPending} className="space-y-5 p-5">
              <Field
                label="Question"
                defaultValue={editing?.question}
                placeholder="Enter FAQ question"
              />

              <TextArea
                label="Answer"
                defaultValue={editing?.answer}
                rows={7}
                placeholder="Enter the complete answer..."
              />

              <div className="grid gap-5 md:grid-cols-2">
                <SelectField
                  label="Category"
                  defaultValue={editing?.categoryId || ""}
                  options={[{ label: "Uncategorized", value: "" }, ...categories.map(category => ({ label: category.name, value: category.id }))]}
                />

                <Field
                  label="Sort Order"
                  defaultValue={
                    editing ? String(editing.sortOrder) : "0"
                  }
                />
              </div>

              <SelectField
                label="Status"
                defaultValue={editing?.status || "Published"}
                options={[
                  {
                    label: "Published",
                    value: "Published",
                  },
                  { label: "Draft", value: "Draft" },
                  { label: "Archived", value: "Archived" },
                ]}
              />

              <div className="border border-black/5 bg-white p-4">
                <p className="text-[11px] font-medium text-[#1d1d1b]">
                  SEO / Structured Data
                </p>

                <p className="mt-2 text-[10px] leading-5 text-black/40">
                  Published questions in published categories are included automatically in FAQPage structured data when enabled on the page.
                </p>
              </div>
            </fieldset>

            <div className="flex justify-end gap-2 border-t border-black/5 bg-white p-5">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="border border-black/10 bg-white px-4 py-2.5 text-[11px]"
              >
                Cancel
              </button>

              <button
                type="submit" disabled={isPending}
                className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white disabled:opacity-50"
              >
                {isPending ? "Saving..." : editing ? "Update FAQ" : "Create FAQ"}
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
  label,
  defaultValue,
  placeholder,
}: {
  label: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={`faq-${label.replaceAll(" ", "-")}`} className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <input
        id={`faq-${label.replaceAll(" ", "-")}`} name={label === "Sort Order" ? "sortOrder" : label.toLowerCase()}
        type={label === "Sort Order" ? "number" : "text"}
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
      <label htmlFor={`faq-${label.replaceAll(" ", "-")}`} className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <textarea
        id={`faq-${label.replaceAll(" ", "-")}`} name={label.toLowerCase()}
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
      <label htmlFor={`faq-${label.replaceAll(" ", "-")}`} className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <select
        id={`faq-${label.replaceAll(" ", "-")}`} name={label.toLowerCase()}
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
