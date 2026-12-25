"use client";

import { createContext, useContext, useState } from "react";
import AdminImageUploader from "@/components/admin/media/AdminImageUploader";
import { saveGlobalSeo } from "@/app/admin/(protected)/settings/seo/actions";
import { type GlobalSeoFields } from "@/lib/global-seo-fields";
const fieldNames: Record<string, keyof GlobalSeoFields> = {
 "Default SEO Title":"defaultTitle", "Title Template":"titleTemplate", "Default Meta Description":"defaultDescription", "Default Keywords":"defaultKeywords", "Canonical Domain":"canonicalDomain", "Site Name":"siteName", "Author":"authorName", "Publisher":"publisherName", "Default OG Title":"defaultOgTitle", "Default OG Description":"defaultOgDescription", "Twitter Card Type":"twitterCard", "Twitter / X Handle":"twitterSite", "Twitter Creator":"twitterCreator", "Google Search Console Verification":"googleVerification", "Bing Webmaster Verification":"bingVerification", "Yandex Verification":"yandexVerification"
};
const SeoContext = createContext<{data: GlobalSeoFields; set: (key:keyof GlobalSeoFields,value:string|boolean)=>void} | null>(null);
function useField(label:string) { const context=useContext(SeoContext)!; const key=fieldNames[label]; return {value:String(context.data[key] ?? ""),onChange:(event: React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>)=>context.set(key,event.target.value)}; }

export default function GlobalSeoEditor({ initial }: {initial:GlobalSeoFields}) {
  const [data,setData]=useState(initial);
  const [message,setMessage]=useState("");
  const [pending,setPending]=useState(false);
  const set=(key:keyof GlobalSeoFields,value:string|boolean)=>setData(current=>({...current,[key]:value}));
  async function save() { setPending(true); setMessage(""); try { const result=await saveGlobalSeo(data); setMessage(result.message); } catch { setMessage("Unable to save SEO settings."); } finally { setPending(false); } }
  return (
    <SeoContext.Provider value={{data,set}}><div className="pb-20">
      {message && <p role="status" className="mb-4 text-sm">{message}</p>}
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
            Settings
          </p>

          <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            SEO Settings
          </h1>

          <p className="mt-2 max-w-3xl text-[13px] leading-6 text-black/45">
            Manage global SEO defaults, social sharing metadata and search visibility.
          </p>
        </div>

        <button
          type="button" disabled={pending} onClick={save}
          className="w-fit bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white"
        >
          Save SEO Settings
        </button>
      </div>

      <div className="space-y-6">
        {/* GLOBAL SEO */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Global SEO Defaults"
            description="Fallback metadata used when a page does not have its own SEO settings."
          />

          <div className="space-y-5 p-5">
            <Field
              label="Default SEO Title"
            />

            <Field
              label="Title Template"
            />

            <TextArea
              label="Default Meta Description"
              rows={4}
            />

            <TextArea
              label="Default Keywords"
              rows={4}
            />

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Canonical Domain"
              />

              <Field
                label="Site Name"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Author"
              />

              <Field
                label="Publisher"
              />
            </div>
          </div>
        </section>

        {/* SEARCH ENGINE VISIBILITY */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Search Engine Visibility"
            description="Default robots behavior for pages that do not override these settings."
          />

          <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-4">
            <ControlledToggle
              label="Index by Default"
              description="Allow search engines to index pages."
              checked={data.robotsIndex}
              onChange={value=>set("robotsIndex",value)}
            />

            <ControlledToggle
              label="Follow Links"
              description="Allow search engines to follow page links."
              checked={data.robotsFollow}
              onChange={value=>set("robotsFollow",value)}
            />


          </div>
        </section>

        {/* OPEN GRAPH */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Open Graph"
            description="Fallback metadata used when your pages are shared on Facebook and other social platforms."
          />

          <div className="space-y-5 p-5">
            <Field
              label="Default OG Title"
            />

            <TextArea
              label="Default OG Description"
              rows={3}
            />

            <ImageField
              label="Default OG Image"
            
              recommendedSize="1200 × 630 px"
            />


          </div>
        </section>

        {/* TWITTER */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Twitter / X"
            description="Default Twitter Card metadata. Uses the shared default OG title, description and image unless a page or item overrides them."
          />

          <div className="space-y-5 p-5">
            <div className="grid gap-5 md:grid-cols-2">

              <SelectField
                label="Twitter Card Type"
                options={[
                  {
                    label: "Summary Large Image",
                    value: "summary_large_image",
                  },
                  {
                    label: "Summary",
                    value: "summary",
                  },
                ]}
              />
            </div>



            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Twitter / X Handle"
                placeholder="@username"
              />

              <Field
                label="Twitter Creator"
                placeholder="@creator"
              />
            </div>
          </div>
        </section>

        {/* GOOGLE SETTINGS */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Google & Search Verification"
            description="Verification codes and search-engine-specific configuration."
          />

          <div className="space-y-5 p-5">
            <Field
              label="Google Search Console Verification"
              placeholder="Paste verification content value"
            />

            <Field
              label="Bing Webmaster Verification"
              placeholder="Paste Bing verification value"
            />

            <Field
              label="Yandex Verification"
              placeholder="Optional verification value"
            />

            <div className="border border-black/5 bg-[#f8f6f3] p-4">
              <p className="text-[11px] font-medium text-[#1d1d1b]">
                Verification Note
              </p>

              <p className="mt-1 text-[10px] leading-5 text-black/40">
                Store only the verification content value here, not the full
                meta tag.
              </p>
            </div>
          </div>
        </section>

      </div>

      {/* BOTTOM SAVE */}
      <div className="mt-6 flex flex-col justify-between gap-4 border border-black/5 bg-[#eee8e1] p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[12px] font-medium text-[#1d1d1b]">
            Global SEO Configuration
          </p>

          <p className="mt-1 text-[10px] text-black/40">
            Individual page and content SEO settings will override these global
            defaults.
          </p>
        </div>

        <button
          type="button" disabled={pending} onClick={save}
          className="bg-[#1d1d1b] px-6 py-3 text-[11px] font-medium text-white"
        >
          Save SEO Settings
        </button>
      </div>
    </div></SeoContext.Provider>
  );
}

function SectionHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="border-b border-black/5 px-5 py-5">
      <h2 className="text-[18px] font-medium text-[#1d1d1b]">
        {title}
      </h2>

      <p className="mt-1 text-[11px] leading-5 text-black/40">
        {description}
      </p>
    </div>
  );
}

function Field({
  label,
  placeholder,
}: {
  label: string;
  placeholder?: string;
}) {
  const binding = useField(label);
  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <input
        type="text"
        {...binding}
        placeholder={placeholder}
        className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30"
      />
    </div>
  );
}

function TextArea({
  label,
  placeholder,
  rows = 4,
}: {
  label: string;
  placeholder?: string;
  rows?: number;
}) {
  const binding = useField(label);
  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <textarea
        rows={rows}
        {...binding}
        placeholder={placeholder}
        className="w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] leading-6 outline-none transition focus:border-black/30"
      />
    </div>
  );
}

function SelectField({
  label,
  options,
}: {
  label: string;
  options: Array<{
    label: string;
    value: string;
  }>;
}) {
  const binding = useField(label);
  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <select
        {...binding}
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

function ImageField({ label, recommendedSize }: {label:string;recommendedSize:string}) {
 const context=useContext(SeoContext)!;
 return <AdminImageUploader label={label} value={context.data.defaultOgImageUrl} altValue={context.data.siteName || "Wedding photography"} onChange={value=>context.set("defaultOgImageUrl",value)} folder="seo" recommendedSize={recommendedSize} />;
}

function ControlledToggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 border border-black/5 bg-[#f8f6f3] p-4">
      <div>
        <p className="text-[11px] font-medium text-[#1d1d1b]">
          {label}
        </p>

        <p className="mt-1 text-[10px] leading-5 text-black/40">
          {description}
        </p>
      </div>

      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1"
      />
    </label>
  );
}

