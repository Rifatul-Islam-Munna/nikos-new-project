"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import AdminImageUploader from "@/components/admin/media/AdminImageUploader";
import { savePortfolioCategory, archivePortfolioCategory } from "@/app/admin/(protected)/portfolio/actions";
const categoryFieldNames: Record<string,string> = {"Category Name":"name","Slug":"slug","Description":"description","Sort Order":"sortOrder","Status":"status","SEO Title":"seoTitle","Meta Description":"metaDescription","Focus Keyword":"focusKeyword","Canonical URL":"canonicalUrl"};

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  cover: string;
  sortOrder: number;
  status: "Published" | "Draft" | "Archived";
  coverAlt:string;seoTitle:string;metaDescription:string;focusKeyword:string;canonicalUrl:string;
};

export default function PortfolioCategoriesEditor({ initialCategories }: { initialCategories:Category[] }) {
  const categories = initialCategories;
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [cover,setCover] = useState("");
  const [coverAlt,setCoverAlt] = useState("");
  const [message,setMessage] = useState("");
  const [isPending,startTransition] = useTransition();

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const deleteCategory = (id: string) => {
    startTransition(async()=>{const result=await archivePortfolioCategory(id);setMessage(result.message);router.refresh();});
  };
  function save() {
    if(!formRef.current)return;
    const form=new FormData(formRef.current);
    const text=(key:string)=>String(form.get(key)??"");
    startTransition(async()=>{try{const result=await savePortfolioCategory({id:editing?.id,name:text("name"),slug:text("slug"),description:text("description"),sortOrder:text("sortOrder"),status:text("status"),seoTitle:text("seoTitle"),metaDescription:text("metaDescription"),focusKeyword:text("focusKeyword"),canonicalUrl:text("canonicalUrl"),coverImageUrl:cover,coverAlt});setMessage(result.message);if(result.success)setShowForm(false);router.refresh();}catch{setMessage("Could not save category. Please try again.");}});
  }

  return (
    <div className="pb-20">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
            Portfolio
          </p>

          <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            Portfolio Categories
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
            Manage portfolio categories, cover images, order and visibility.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCover("");setCoverAlt("");setEditing(null);
            setShowForm(true);
          }}
          className="w-fit bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white"
        >
          + Add Category
        </button>
      </div>

      <p role="status" className="mb-4 text-[12px]">{message}</p>
      {/* CATEGORY LIST */}
      <div className="overflow-hidden border border-black/5 bg-white">
        <div className="hidden grid-cols-[90px_1.2fr_1.5fr_90px_100px_140px] gap-4 border-b border-black/5 bg-[#f8f6f3] px-5 py-3 lg:grid">
          <Head>Cover</Head>
          <Head>Category</Head>
          <Head>Description</Head>
          <Head>Order</Head>
          <Head>Status</Head>
          <Head align="right">Action</Head>
        </div>

        {categories.map((category) => (
          <div
            key={category.id}
            className="grid gap-4 border-b border-black/5 p-5 last:border-b-0 lg:grid-cols-[90px_1.2fr_1.5fr_90px_100px_140px] lg:items-center"
          >
            <div className="h-[72px] w-[72px] overflow-hidden bg-[#eeeae5]">
              {category.cover && <img
                src={category.cover}
                alt={category.coverAlt || category.name}
                className="h-full w-full object-cover"
              />}
            </div>

            <div>
              <p className="text-[13px] font-medium text-[#1d1d1b]">
                {category.name}
              </p>

              <p className="mt-1 text-[10px] text-black/35">
                /portfolio?category={category.slug}
              </p>
            </div>

            <p className="text-[11px] leading-5 text-black/45">
              {category.description}
            </p>

            <span className="text-[11px] text-black/55">
              {category.sortOrder}
            </span>

            <span className="inline-flex w-fit border border-black/5 bg-[#f3f0ec] px-2 py-1 text-[9px] text-black/55">
              {category.status}
            </span>

            <div className="flex flex-wrap justify-start gap-2 lg:justify-end">
              <button
                type="button"
                onClick={() => {
                  setCover(category.cover);setCoverAlt(category.coverAlt);setEditing(category);
                  setShowForm(true);
                }}
                className="border border-black/10 bg-white px-3 py-2 text-[10px]"
              >
                Edit
              </button>

              <button
                type="button"
                onClick={() =>
                  deleteCategory(category.id)
                }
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
          Frontend Category Layout
        </p>

        <p className="mt-2 max-w-3xl text-[11px] leading-5 text-black/45">
          These categories control Portfolio filtering and item assignment. Category
          cards. Cover image, title, description and sort order will come
          directly from PostgreSQL.
        </p>
      </div>

      {/* MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <form ref={formRef} onSubmit={event=>{event.preventDefault();save();}} className="max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-[#f3f0ec]">
            <div className="flex items-center justify-between border-b border-black/5 bg-white px-5 py-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.15em] text-black/35">
                  Portfolio Category
                </p>

                <h2 className="mt-1 text-[18px] font-medium text-[#1d1d1b]">
                  {editing ? "Edit Category" : "Add Category"}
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

            <div className="space-y-5 p-5">
              <Field
                label="Category Name"
                defaultValue={editing?.name??""}
                placeholder="Wedding"
              />

              <Field
                label="Slug"
                defaultValue={editing?.slug??""}
                placeholder="wedding"
              />

              <TextArea
                label="Description"
                defaultValue={editing?.description??""}
                rows={4}
              />

              <AdminImageUploader label="Category Cover" value={cover} altValue={coverAlt} folder="portfolio/categories" onChange={setCover} onAltChange={setCoverAlt} />

              <div className="grid gap-5 md:grid-cols-2">
                <Field
                  label="Sort Order"
                  defaultValue={String(editing?.sortOrder??0)}
                />

                <SelectField
                  label="Status"
                  defaultValue={editing?.status.toLowerCase()??"published"}
                  options={[{label:"Archived",value:"archived"},
                    {
                      label: "Published",
                      value: "published",
                    },
                    {
                      label: "Draft",
                      value: "draft",
                    },
                  ]}
                />
              </div>

              <div className="border-t border-black/5 pt-5">
                <p className="text-[12px] font-medium text-[#1d1d1b]">
                  Category SEO
                </p>

                <div className="mt-5 space-y-5">
                  <Field
                    label="SEO Title"
                    defaultValue={editing?.seoTitle??""}
                  />

                  <TextArea
                    label="Meta Description"
                    rows={3}
                  defaultValue={editing?.metaDescription??""} />

                  <Field
                    label="Focus Keyword"
                    placeholder="Wedding photography Greece"
                  defaultValue={editing?.focusKeyword??""} />

                  <Field
                    label="Canonical URL"
                    defaultValue={editing?.canonicalUrl??""}
                  />
                </div>
              </div>
            </div>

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
                className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white"
              >
                {editing
                  ? "Update Category"
                  : "Create Category"}
              </button>
            </div>
          </form>
        </div>
      )}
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
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <input
        name={categoryFieldNames[label]} aria-label={label}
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
  rows = 4,
}: {
  label: string;
  defaultValue?: string;
  rows?: number;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <textarea
        name={categoryFieldNames[label]} aria-label={label}
        rows={rows}
        defaultValue={defaultValue}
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
        name={categoryFieldNames[label]} aria-label={label}
        defaultValue={defaultValue}
        className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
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