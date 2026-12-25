"use client";

import { useState, useTransition } from "react";
import AdminImageUploader from "@/components/admin/media/AdminImageUploader";
import { saveSiteSettings } from "@/app/admin/(protected)/settings/site/actions";
import type { SiteSettingsData, SitePage } from "@/lib/site-settings-defaults";

export default function SiteSettingsEditor({ initialData, initialPages }: { initialData: SiteSettingsData; initialPages: SitePage[] }) {
  const [data, setData] = useState(initialData), [pages, setPages] = useState(initialPages);
  const [message, setMessage] = useState(""); const [pending, startTransition] = useTransition();
  const useTextLogo = data.fields.textLogoEnabled;
  const setUseTextLogo = (value: boolean) => setData(current => ({ ...current, fields: { ...current.fields, textLogoEnabled: value } }));
  const update = (key: keyof SiteSettingsData["fields"], value: string) => setData(current => ({ ...current, fields: { ...current.fields, [key]: value } }));
  function save() { setMessage(""); startTransition(async () => { try { const result = await saveSiteSettings(data, pages); setMessage(result.message); } catch { setMessage("Could not save settings. Please try again."); } }); }


  return (
    <div className="pb-20">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
            Settings
          </p>

          <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            Site Settings
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
            Manage branding, logos, contact details, social links and footer
            information.
          </p>
        </div>

        <button
          type="button" onClick={save} disabled={pending}
          className="w-fit bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white"
        >
          Save Site Settings
        </button>
      </div>

      <p role="status" className="mb-4 text-[12px]">{message}</p>
      <fieldset disabled={pending} className="space-y-6">
        {/* BRANDING */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Branding"
            description="Manage website identity and logo variations."
          />

          <div className="space-y-6 p-5">
            <ToggleField
              label="Use Current Text Logo"
              description="Keep the existing NA / Nikos Arvanitidis / Photography text-based logo as fallback."
              checked={useTextLogo}
              onChange={setUseTextLogo}
            />

            {useTextLogo && (
              <div className="grid gap-5 md:grid-cols-3">
                <Field label="Logo Initials" value={data.fields.textLogoPrimary} onChange={value=>update("textLogoPrimary",value)}
                />

                <Field label="Brand Name" value={data.fields.photographerName} onChange={value=>update("photographerName",value)}
                />

                <Field label="Logo Secondary Text" value={data.fields.textLogoSecondary} onChange={value=>update("textLogoSecondary",value)}
                />
              </div>
            )}

            <div className="grid gap-6 xl:grid-cols-2">
              <AdminImageUploader label="Main Logo" value={data.fields.mainLogoUrl} altValue={data.logoAlts.mainLogoUrl} folder="site/logos" recommendedSize="500 x 180 px" onChange={url=>update("mainLogoUrl",url)} onAltChange={alt=>setData(current=>({...current,logoAlts:{...current.logoAlts,mainLogoUrl:alt}}))}/>

              <AdminImageUploader label="Light / White Logo" value={data.fields.lightLogoUrl} altValue={data.logoAlts.lightLogoUrl} folder="site/logos" recommendedSize="500 x 180 px" onChange={url=>update("lightLogoUrl",url)} onAltChange={alt=>setData(current=>({...current,logoAlts:{...current.logoAlts,lightLogoUrl:alt}}))}/>

              <AdminImageUploader label="Dark Logo" value={data.fields.darkLogoUrl} altValue={data.logoAlts.darkLogoUrl} folder="site/logos" recommendedSize="500 x 180 px" onChange={url=>update("darkLogoUrl",url)} onAltChange={alt=>setData(current=>({...current,logoAlts:{...current.logoAlts,darkLogoUrl:alt}}))}/>

              <AdminImageUploader label="Mobile Logo" value={data.fields.mobileLogoUrl} altValue={data.logoAlts.mobileLogoUrl} folder="site/logos" recommendedSize="500 x 180 px" onChange={url=>update("mobileLogoUrl",url)} onAltChange={alt=>setData(current=>({...current,logoAlts:{...current.logoAlts,mobileLogoUrl:alt}}))}/>

              <AdminImageUploader label="Footer Logo" value={data.fields.footerLogoUrl} altValue={data.logoAlts.footerLogoUrl} folder="site/logos" recommendedSize="500 x 180 px" onChange={url=>update("footerLogoUrl",url)} onAltChange={alt=>setData(current=>({...current,logoAlts:{...current.logoAlts,footerLogoUrl:alt}}))}/>
            </div>
          </div>
        </section>

        {/* GENERAL */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="General Information"
            description="Basic business and website information."
          />

          <div className="space-y-5 p-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Business / Site Name" value={data.fields.siteName} onChange={value=>update("siteName",value)}
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Email Address" value={data.fields.email} onChange={value=>update("email",value)}
              />

              <Field label="Phone Number" value={data.fields.phone} onChange={value=>update("phone",value)}
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2"><Field label="Email Link" value={data.fields.emailHref} onChange={value=>update("emailHref",value)}/><Field label="Phone Link" value={data.fields.phoneHref} onChange={value=>update("phoneHref",value)}/></div>
            <TextArea label="Business Address" value={data.fields.address} onChange={value=>update("address",value)}
              rows={3}
            />
          </div>
        </section>

        {/* SOCIAL LINKS */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Social Media"
            description="Only social networks with a URL will be displayed on the website."
          />

          <div className="grid gap-5 p-5 md:grid-cols-2">
            <Field label="Instagram" value={data.fields.instagramUrl} onChange={value=>update("instagramUrl",value)}
            />

            <Field label="Facebook" value={data.fields.facebookUrl} onChange={value=>update("facebookUrl",value)}
            />
          </div>
        </section>

        {/* FOOTER */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Footer Settings"
            description="Manage footer content and website-wide information."
          />

          <div className="space-y-5 p-5">
            <TextArea label="Footer Description" value={data.fields.footerText} onChange={value=>update("footerText",value)}
              rows={3}
            />

            

            

            <div className="grid gap-5 md:grid-cols-2">{Object.entries(data.labels).map(([key,value])=><Field key={key} label={`${key[0].toUpperCase()+key.slice(1)} Label`} value={value} onChange={value=>setData(current=>({...current,labels:{...current.labels,[key]:value}}))}/>)}</div>
            <Field label="Copyright Text" value={data.fields.copyrightText} onChange={value=>update("copyrightText",value)}
            />


          </div>
        </section>

        <section className="border border-black/5 bg-white"><SectionHeader title="Navigation Visibility" description="Existing Page flags control published navigation links. Routes, grouping and existing link order are preserved."/><div className="divide-y divide-black/5">{pages.map((page,index)=><div key={page.key} className="grid gap-3 p-5 text-[12px] sm:grid-cols-[1fr_140px_140px]"><div><p className="font-medium">{page.title}</p><p className="mt-1 text-[10px] text-black/40">{page.slug}  {page.status}</p></div><label className="flex items-center gap-3">Header<input type="checkbox" checked={page.showInNav} onChange={event=>setPages(current=>current.map((item,i)=>i===index?{...item,showInNav:event.target.checked}:item))}/></label><label className="flex items-center gap-3">Footer<input type="checkbox" checked={page.showInFooter} onChange={event=>setPages(current=>current.map((item,i)=>i===index?{...item,showInFooter:event.target.checked}:item))}/></label></div>)}</div></section>
      </fieldset>

      {/* BOTTOM SAVE */}
      <div className="mt-6 flex flex-col justify-between gap-4 border border-black/5 bg-[#eee8e1] p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[12px] font-medium text-[#1d1d1b]">
            Site Configuration
          </p>

          <p className="mt-1 text-[10px] text-black/40">
            Global values are stored in PostgreSQL. Navigation visibility uses existing Page flags. Footer description supports line breaks; copyright supports {"{year}"}.
          </p>
        </div>

        <button
          type="button" onClick={save} disabled={pending}
          className="bg-[#1d1d1b] px-6 py-3 text-[11px] font-medium text-white"
        >
          Save Site Settings
        </button>
      </div>
    </div>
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
  value,
  onChange,
  placeholder,
  suffix,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  suffix?: string;
}) {
  return (
    <div>
      <label htmlFor={`site-${label.replaceAll(" ","-")}`} className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <div className="flex">
        <input
          id={`site-${label.replaceAll(" ","-")}`} type="text"
          value={value} onChange={event=>onChange(event.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
        />

        {suffix && (
          <div className="flex items-center border border-l-0 border-black/10 bg-[#f3f0ec] px-3 text-[10px] text-black/40">
            {suffix}
          </div>
        )}
      </div>
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label htmlFor={`site-${label.replaceAll(" ","-")}`} className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <textarea
        id={`site-${label.replaceAll(" ","-")}`} rows={rows}
        value={value} onChange={event=>onChange(event.target.value)}
        className="w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] leading-6 outline-none focus:border-black/30"
      />
    </div>
  );
}

function ToggleField({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-5 border border-black/5 bg-[#f8f6f3] p-4">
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

