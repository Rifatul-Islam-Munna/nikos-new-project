"use client";
import Link from "next/link";
import { useState,useTransition } from "react";
import AdminImageUploader from "@/components/admin/media/AdminImageUploader";
import { saveContactPage } from "@/app/admin/(protected)/pages/contact/actions";
import type { ContactPageData } from "@/lib/contact-page-defaults";
export default function ContactPageEditor({initialData}:{initialData:ContactPageData}){
 const [data,setData]=useState(initialData);const [message,setMessage]=useState("");const [isPending,startTransition]=useTransition();
 function update(group:"hero"|"info"|"form"|"behaviour"|"cta"|"seo",key:string,value:string|boolean){setData(current=>({...current,[group]:{...current[group],[key]:value}}));}
 function save(group?:string){setMessage("");startTransition(async()=>{try{const result=await saveContactPage(data,group);setMessage(result.message);}catch{setMessage("Could not save. Please try again.");}});}
 function fields(group:"hero"|"info"|"form"|"behaviour"|"cta"|"seo"){return Object.entries(data[group]).filter(([key])=>!["image","imageAlt","ogImageUrl","ogImageAlt","twitterImageUrl","twitterImageAlt"].includes(key)).map(([key,value])=><label key={key} className="block text-[11px] font-medium">{key.replace(/([A-Z])/g," $1").replace(/^./,letter=>letter.toUpperCase())}{typeof value==="boolean"?<input type="checkbox" checked={value} onChange={event=>update(group,key,event.target.checked)} className="ml-3"/>:<textarea rows={key.toLowerCase().includes("description")||key==="customSchemaJson"?4:1} value={value} onChange={event=>update(group,key,event.target.value)} className="mt-2 w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"/>}</label>);}
 return <div className="pb-20">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.15em] text-black/35">
            <Link href="/admin/pages" className="hover:text-black">
              Pages
            </Link>

            <span>/</span>

            <span>Contact</span>
          </div>

          <h1 className="mt-3 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            Contact Page
          </h1>

          <p className="mt-2 max-w-3xl text-[13px] leading-6 text-black/45">
            Manage the public Contact heading, introduction, CTA and SEO without changing the existing frontend
            design.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href="/contact"
            target="_blank"
            rel="noreferrer"
            className="border border-black/10 bg-white px-4 py-2.5 text-[11px]"
          >
            View Page
          </a>

          <button type="button" onClick={()=>save()} disabled={isPending} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white">{isPending ? "Saving..." : "Save Changes"}</button>
        </div>
      </div>


 <p role="status" className="mb-4 text-[12px]">{message}</p>
 <fieldset disabled={isPending} className="space-y-6">
 <section className="border border-black/5 bg-white"><div className="border-b border-black/5 px-5 py-5"><h2 className="text-[18px] font-medium">Page Settings</h2></div><div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">{([["published","Page Published"],["heroEnabled","Show Intro"],["infoEnabled","Show Contact Information"],["formEnabled","Enable Contact Form"],["ctaEnabled","Show CTA"]] as const).map(([key,label])=><label key={key} className="flex items-center justify-between border border-black/5 bg-[#f8f6f3] p-4 text-[11px]">{label}<input type="checkbox" checked={data[key]} onChange={event=>setData(current=>({...current,[key]:event.target.checked}))}/></label>)}</div></section>
 {([["hero","Contact Hero"],["info","Contact Information Labels"],["form","Inquiry Form"],["behaviour","Form Messages"]] as const).map(([group,title])=><section key={group} className="border border-black/5 bg-white"><div className="border-b border-black/5 px-5 py-5"><h2 className="text-[18px] font-medium">{title}</h2></div><div className="space-y-5 p-5">{fields(group)}<button type="button" onClick={()=>save(group)} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] text-white">Save {title}</button></div></section>)}
 <section className="border border-black/5 bg-white"><div className="border-b border-black/5 p-5"><h2 className="text-[18px] font-medium">Event Types</h2></div><div className="space-y-5 p-5"><label className="block text-[11px]">Event Types (one per line)<textarea rows={8} value={data.eventTypes.join("\n")} onChange={event=>setData(current=>({...current,eventTypes:event.target.value.split("\n")}))} className="mt-2 w-full border border-black/10 px-4 py-3 text-[12px]"/></label><button type="button" onClick={()=>save("eventTypes")} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] text-white">Save Event Types</button></div></section>
 <section className="border border-black/5 bg-white"><div className="border-b border-black/5 px-5 py-5"><h2 className="text-[18px] font-medium">Contact CTA</h2></div><div className="space-y-5 p-5">{fields("cta")}<AdminImageUploader label="CTA Background Image" value={data.cta.image} altValue={data.cta.imageAlt} folder="contact/cta" onChange={url=>update("cta","image",url)} onAltChange={alt=>update("cta","imageAlt",alt)}/><button type="button" onClick={()=>save("cta")} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] text-white">Save Contact CTA</button></div></section>
 <section className="border border-black/5 bg-white"><div className="border-b border-black/5 px-5 py-5"><h2 className="text-[18px] font-medium">Contact Page SEO</h2><p className="mt-1 text-[11px] text-black/40">Empty SEO fields inherit global metadata. Global contact details are read from Site Settings and are not duplicated here.</p></div><div className="space-y-5 p-5">{fields("seo")}<AdminImageUploader label="OG Image" value={data.seo.ogImageUrl} altValue={data.seo.ogImageAlt} folder="contact/seo" onChange={url=>update("seo","ogImageUrl",url)} onAltChange={alt=>update("seo","ogImageAlt",alt)}/><AdminImageUploader label="Twitter Image" value={data.seo.twitterImageUrl} altValue={data.seo.twitterImageAlt} folder="contact/seo" onChange={url=>update("seo","twitterImageUrl",url)} onAltChange={alt=>update("seo","twitterImageAlt",alt)}/><button type="button" onClick={()=>save("seo")} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] text-white">Save Contact SEO</button></div></section>
 </fieldset>
 <div className="mt-6 flex justify-end border border-black/5 bg-[#eee8e1] p-5"><button type="button" onClick={()=>save()} disabled={isPending} className="bg-[#1d1d1b] px-6 py-3 text-[11px] font-medium text-white">{isPending?"Saving...":"Save Contact Page"}</button></div>
 </div>;
}
