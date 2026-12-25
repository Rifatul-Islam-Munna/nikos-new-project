"use client";
import Link from "next/link";
import { useState,useTransition } from "react";
import AdminImageUploader from "@/components/admin/media/AdminImageUploader";
import { saveStoryPage } from "@/app/admin/(protected)/pages/stories/actions";
import type { StoryPageEditorData } from "@/lib/story-page-defaults";
export default function StoryPageEditor({initialData}:{initialData:StoryPageEditorData}){
 const [data,setData]=useState(initialData);const [message,setMessage]=useState("");const [isPending,startTransition]=useTransition();
 function update(group:"hero"|"cta"|"seo",key:string,value:string|boolean){setData(current=>({...current,[group]:{...current[group],[key]:value}}));}
 function save(){setMessage("");startTransition(async()=>{try{const result=await saveStoryPage(data);setMessage(result.message);}catch{setMessage("Could not save. Please try again.");}});}
 function fields(group:"hero"|"cta"|"seo"){return Object.entries(data[group]).filter(([key])=>!["image","imageAlt","ogImageUrl","ogImageAlt","twitterImageUrl","twitterImageAlt"].includes(key)).map(([key,value])=><label key={key} className="block text-[11px] font-medium">{key.replace(/([A-Z])/g," $1").replace(/^./,letter=>letter.toUpperCase())}{typeof value==="boolean"?<input type="checkbox" checked={value} onChange={event=>update(group,key,event.target.checked)} className="ml-3"/>:<textarea rows={key.toLowerCase().includes("description")||key==="customSchemaJson"?4:1} value={value} onChange={event=>update(group,key,event.target.value)} className="mt-2 w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"/>}</label>);}
 return <div className="pb-20">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.15em] text-black/35">
            <Link href="/admin/pages" className="hover:text-black">
              Pages
            </Link>

            <span>/</span>

            <span>Stories</span>
          </div>

          <h1 className="mt-3 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            Stories Page
          </h1>

          <p className="mt-2 max-w-3xl text-[13px] leading-6 text-black/45">
            Manage the public Story landing page content, category
            presentation, CTA and SEO without changing the existing frontend
            design.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href="/stories"
            target="_blank"
            rel="noreferrer"
            className="border border-black/10 bg-white px-4 py-2.5 text-[11px]"
          >
            View Page
          </a>

          <button type="button" onClick={save} disabled={isPending} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white">{isPending ? "Saving..." : "Save Changes"}</button>
        </div>
      </div>


 <p role="status" className="mb-4 text-[12px]">{message}</p>
 <fieldset disabled={isPending} className="space-y-6">
 <section className="border border-black/5 bg-white"><div className="border-b border-black/5 px-5 py-5"><h2 className="text-[18px] font-medium">Page Settings</h2></div><div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">{([["published","Page Published"],["showInNav","Show In Navigation"],["heroEnabled","Show Intro"],["ctaEnabled","Show CTA"]] as const).map(([key,label])=><label key={key} className="flex items-center justify-between border border-black/5 bg-[#f8f6f3] p-4 text-[11px]">{label}<input type="checkbox" checked={data[key]} onChange={event=>setData(current=>({...current,[key]:event.target.checked}))}/></label>)}</div></section>
 <section className="border border-black/5 bg-white"><div className="border-b border-black/5 px-5 py-5"><h2 className="text-[18px] font-medium">Story Hero & Gallery Labels</h2></div><div className="space-y-5 p-5">{fields("hero")}<AdminImageUploader label="Hero Image" value={data.hero.image} altValue={data.hero.imageAlt} folder="stories/hero" onChange={url=>update("hero","image",url)} onAltChange={alt=>update("hero","imageAlt",alt)}/></div></section>
 <section className="border border-black/5 bg-white"><div className="border-b border-black/5 px-5 py-5"><h2 className="text-[18px] font-medium">Story CTA</h2></div><div className="space-y-5 p-5">{fields("cta")}<AdminImageUploader label="CTA Background Image" value={data.cta.image} altValue={data.cta.imageAlt} folder="story/cta" onChange={url=>update("cta","image",url)} onAltChange={alt=>update("cta","imageAlt",alt)}/></div></section>
 <section className="border border-black/5 bg-white"><div className="border-b border-black/5 px-5 py-5"><h2 className="text-[18px] font-medium">Story Page SEO</h2><p className="mt-1 text-[11px] text-black/40">Empty fields inherit global metadata. Item SEO is managed in each story editor.</p></div><div className="space-y-5 p-5">{fields("seo")}<AdminImageUploader label="OG Image" value={data.seo.ogImageUrl} altValue={data.seo.ogImageAlt} folder="story/seo" onChange={url=>update("seo","ogImageUrl",url)} onAltChange={alt=>update("seo","ogImageAlt",alt)}/><AdminImageUploader label="Twitter Image" value={data.seo.twitterImageUrl} altValue={data.seo.twitterImageAlt} folder="story/seo" onChange={url=>update("seo","twitterImageUrl",url)} onAltChange={alt=>update("seo","twitterImageAlt",alt)}/></div></section>
 </fieldset>
 <div className="mt-6 flex justify-end border border-black/5 bg-[#eee8e1] p-5"><button type="button" onClick={save} disabled={isPending} className="bg-[#1d1d1b] px-6 py-3 text-[11px] font-medium text-white">{isPending?"Saving...":"Save Story Page"}</button></div>
 </div>;
}
