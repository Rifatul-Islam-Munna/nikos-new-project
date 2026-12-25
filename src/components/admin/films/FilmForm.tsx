"use client";

import Link from "next/link";
import { useRef,useState,useTransition } from "react";
import {useRouter} from "next/navigation";
import AdminImageUploader from "@/components/admin/media/AdminImageUploader";
import {defaultFilmItem,filmVideoDefaults,filmFieldNames,type FilmEditorData} from "@/lib/film-editor-data";
import {saveFilmItem} from "@/app/admin/(protected)/films/actions";

type FilmFormProps = {
  mode: "create" | "edit";
  initialData?:FilmEditorData;
  categories:{id:string;name:string}[];
};

type VideoSource = "UPLOAD" | "YOUTUBE" | "VIMEO";

export default function FilmForm({mode,initialData,categories}:FilmFormProps){
 const editing=mode==="edit";const defaults={...defaultFilmItem,...filmVideoDefaults};
 const [videoSource,setVideoSource]=useState<VideoSource>((initialData?.videoSource??"UPLOAD") as VideoSource);
 const [videoUrl,setVideoUrl]=useState(initialData?.videoUrl??"");
 const [uploadedVideoUrl,setUploadedVideoUrl]=useState(initialData?.uploadedVideoUrl|| (initialData?.videoSource==="UPLOAD"?initialData.videoUrl:"") || "");
 const [coverImageUrl,setCoverImageUrl]=useState(initialData?.coverImageUrl??"");const [coverAlt,setCoverAlt]=useState(initialData?.coverAlt??"");const [ogImageUrl,setOgImageUrl]=useState(initialData?.ogImageUrl??"");const [twitterImageUrl,setTwitterImageUrl]=useState(initialData?.twitterImageUrl??"");
 const [message,setMessage]=useState("");const [isPending,startTransition]=useTransition();const formRef=useRef<HTMLFormElement>(null);const router=useRouter();
 function save(draft=false){if(!formRef.current)return;const form=new FormData(formRef.current);const fields=Object.fromEntries(Object.entries(defaults).map(([key,value])=>[key,typeof value==="boolean"?form.get(key)==="on":String(form.get(key)??value)])) as typeof defaults;
 const data={...fields,id:initialData?.id,coverImageUrl,coverAlt,ogImageUrl,twitterImageUrl,videoSource,videoUrl:videoSource==="UPLOAD"?"":videoUrl,uploadedVideoUrl:videoSource==="UPLOAD"?uploadedVideoUrl:"",...(draft?{status:"draft"}:!editing?{status:"published"}:{})};setMessage("");startTransition(async()=>{try{const result=await saveFilmItem(data);setMessage(result.message);if(result.success&&result.id)router.push(`/admin/films/${result.id}/edit`);router.refresh();}catch{setMessage("Could not save. Please try again.");}});}
 return (
    <form ref={formRef} onSubmit={event=>{event.preventDefault();save();}} className="pb-20">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.15em] text-black/35">
            <Link href="/admin/films" className="hover:text-black">
              Films
            </Link>

            <span>/</span>

            <span>{editing ? "Edit Film" : "Add Film"}</span>
          </div>

          <h1 className="mt-3 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            {editing ? "Edit Film" : "Add Film"}
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
            Manage film content, video source, cover image and SEO settings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {editing && (
            <a
              href={`/films/${initialData?.slug??""}`}
              target="_blank"
              rel="noreferrer"
              className="border border-black/10 bg-white px-4 py-2.5 text-[11px]"
            >
              View Film
            </a>
          )}

          <button type="button" onClick={()=>save(true)} disabled={isPending} className="border border-black/10 bg-white px-4 py-2.5 text-[11px]">Save Draft</button>

          <button type="submit" disabled={isPending} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white">{editing ? "Update Film" : "Publish Film"}
          </button>
        </div>
      </div>

      <p role="status" className="mb-4 text-[12px]">{message}</p>
      <fieldset disabled={isPending} className="space-y-6">
        {/* BASIC INFO */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Film Information"
            description="Main film content used on listing and detail pages."
          />

          <div className="space-y-5 p-5">
            <Field
              label="Film Title"
              defaultValue={initialData?.title ?? defaults.title}
              placeholder="Enter film title"
            />

            <Field
              label="Subtitle"
              defaultValue={initialData?.subtitle ?? defaults.subtitle}
              placeholder="Short film subtitle"
            />

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Slug"
                defaultValue={initialData?.slug ?? defaults.slug}
                placeholder="giorgos-sissy"
              />

              <SelectField
                label="Category"
                defaultValue={initialData?.categoryId ?? defaults.categoryId}
                options={[{label:"Select Category",value:""},...categories.map(c=>({label:c.name,value:c.id}))]}
              />
            </div>

            <TextArea
              label="Description"
              defaultValue={initialData?.description ?? defaults.description}
              rows={7}
            />

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Location"
                defaultValue={initialData?.location ?? defaults.location}
              />

              <Field
                label="Event Date"
                defaultValue={initialData?.eventDate ?? defaults.eventDate}
                type="date"
              />
            </div>
          </div>
        </section>

        {/* COVER */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Film Cover / Poster"
            description="Displayed before the video loads and on film listing cards."
          />

          <div className="p-5">
            <AdminImageUploader label="Film Cover Image" value={coverImageUrl} altValue={coverAlt} folder="films/covers" onChange={setCoverImageUrl} onAltChange={setCoverAlt}/>
          </div>
        </section>

        {/* VIDEO SOURCE */}
        <section className="border border-black/5 bg-white"><SectionHeader title="Video Source" description="Choose a direct video URL, YouTube or Vimeo."/><div className="space-y-6 p-5"><div className="grid gap-4 md:grid-cols-3"><SourceCard title="Direct Video" description="Use an existing MP4 or WebM video URL." active={videoSource==="UPLOAD"} onClick={()=>setVideoSource("UPLOAD")}/><SourceCard title="YouTube" description="Use a YouTube URL or video ID." active={videoSource==="YOUTUBE"} onClick={()=>setVideoSource("YOUTUBE")}/><SourceCard title="Vimeo" description="Use a Vimeo URL or video ID." active={videoSource==="VIMEO"} onClick={()=>setVideoSource("VIMEO")}/></div>{videoSource==="UPLOAD"?<label className="block text-[11px] font-medium">Direct Video URL<input aria-label="Direct Video URL" value={uploadedVideoUrl} onChange={event=>setUploadedVideoUrl(event.target.value)} placeholder="/videos/film.mp4 or https://..." className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"/></label>:<label className="block text-[11px] font-medium">{videoSource==="YOUTUBE"?"YouTube URL / ID":"Vimeo URL / ID"}<input aria-label={videoSource==="YOUTUBE"?"YouTube URL / ID":"Vimeo URL / ID"} value={videoUrl} onChange={event=>setVideoUrl(event.target.value)} placeholder={videoSource==="YOUTUBE"?"https://www.youtube.com/watch?v=...":"https://vimeo.com/..."} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"/></label>}<Field label="Video Duration (seconds)" defaultValue={initialData?.videoDuration??filmVideoDefaults.videoDuration}/></div></section>

        {/* VIDEO SETTINGS */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Video Playback Settings"
            description="Control player behavior on the film detail page."
          />

          <div className="p-5">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <ToggleField
                label="Autoplay"
                description="Automatically start playback when supported." defaultChecked={initialData?.autoplay ?? defaults.autoplay}
              />

              <ToggleField
                label="Muted Autoplay"
                description="Mute video when autoplay is enabled."
                defaultChecked={initialData?.muted ?? defaults.muted}
              />

              <ToggleField
                label="Loop Video"
                description="Restart video automatically after ending." defaultChecked={initialData?.loop ?? defaults.loop}
              />

              <ToggleField
                label="Show Controls"
                description="Show player controls."
                defaultChecked={initialData?.showControls ?? defaults.showControls}
              />

              <SelectField label="Preload" defaultValue={initialData?.preload??filmVideoDefaults.preload} options={[{label:"None",value:"none"},{label:"Metadata",value:"metadata"},{label:"Auto",value:"auto"}]}/>

              <ToggleField
                label="Allow Fullscreen"
                description="Allow visitor to enter fullscreen mode."
                defaultChecked={initialData?.allowFullscreen ?? defaults.allowFullscreen}
              />
            </div>
          </div>
        </section>

        <section className="border border-black/5 bg-white"><SectionHeader title="Twitter / X" description="Film social metadata."/><div className="space-y-5 p-5"><Field label="Twitter Title" defaultValue={initialData?.twitterTitle??defaults.twitterTitle}/><TextArea label="Twitter Description" defaultValue={initialData?.twitterDescription??defaults.twitterDescription}/><AdminImageUploader label="Twitter Image" value={twitterImageUrl} altValue={coverAlt} folder="films/seo" onChange={setTwitterImageUrl} onAltChange={setCoverAlt}/></div></section>
        {/* DISPLAY */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Display Settings"
            description="Control publication and homepage placement."
          />

          <div className="space-y-5 p-5">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              

              <ToggleField
                label="Featured"
                description="Allow film to appear in featured sections."
                defaultChecked={initialData?.featured ?? defaults.featured}
              />

              <ToggleField
                label="Show On Homepage"
                description="Allow this film in homepage Wedding Films section."
                defaultChecked={initialData?.showOnHomepage ?? defaults.showOnHomepage}
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Sort Order"
                defaultValue={initialData?.sortOrder ?? defaults.sortOrder}
              />

              <SelectField
                label="Status"
                defaultValue={initialData?.status ?? defaults.status}
                options={[
                  { label: "Draft", value: "draft" },
                  { label: "Published", value: "published" },
                  { label: "Archived", value: "archived" },
                ]}
              />
            </div>
          </div>
        </section>

        {/* SEO */}
        <section className="border border-black/5 bg-white">
          <div className="border-b border-black/5 px-5 py-5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-black/35">
              Search Engine Optimization
            </p>

            <h2 className="mt-2 text-[20px] font-medium text-[#1d1d1b]">
              SEO Settings
            </h2>
          </div>

          <div className="space-y-7 p-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="SEO Title"
                defaultValue={initialData?.seoTitle ?? defaults.seoTitle}
              />

              <Field
                label="Focus Keyword"
                defaultValue={initialData?.focusKeyword ?? defaults.focusKeyword}
              />
            </div>

            <TextArea
              label="Meta Description"
              defaultValue={initialData?.metaDescription ?? defaults.metaDescription}
              rows={4}
            />

            <Field
              label="Secondary Keywords"
              defaultValue={initialData?.secondaryKeywords ?? defaults.secondaryKeywords}
            />

            <Field
              label="Canonical URL"
              defaultValue={initialData?.canonicalUrl ?? defaults.canonicalUrl}
            />

            <div className="border-t border-black/5 pt-6">
              <h3 className="text-[14px] font-medium">
                Open Graph
              </h3>

              <div className="mt-5 space-y-5">
                <Field
                  label="OG Title"
                  defaultValue={initialData?.ogTitle ?? defaults.ogTitle}
                />

                <TextArea
                  label="OG Description"
                  defaultValue={initialData?.ogDescription ?? defaults.ogDescription}
                  rows={3}
                />

                <AdminImageUploader label="OG Image" value={ogImageUrl} altValue={coverAlt} folder="films/seo" onChange={setOgImageUrl} onAltChange={setCoverAlt}/>
              </div>
            </div>

            

            <div className="border-t border-black/5 pt-6">
              <h3 className="text-[14px] font-medium">
                Search Visibility
              </h3>

              <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <ToggleField
                  label="Index"
                  description="Allow search engines to index this film."
                  defaultChecked={initialData?.allowIndex ?? defaults.allowIndex}
                />

                <ToggleField
                  label="Follow"
                  description="Allow search engines to follow links."
                  defaultChecked={initialData?.allowFollow ?? defaults.allowFollow}
                />

                <ToggleField
                  label="Video Preview"
                  description="Allow video previews in search."
                  defaultChecked={initialData?.allowVideoPreview ?? defaults.allowVideoPreview}
                />

                
              </div>
            </div>

            <div className="border-t border-black/5 pt-6">
              <SelectField
                label="Schema Type"
                defaultValue={initialData?.schemaType ?? defaults.schemaType}
                options={[
                  {
                    label: "VideoObject",
                    value: "VideoObject",
                  },
                  {
                    label: "WebPage",
                    value: "WebPage",
                  },
                ]}
              />

              <div className="mt-5">
                <TextArea
                  label="Custom Schema JSON"
                  rows={8}
                  placeholder='{"@context":"https://schema.org", ...}' defaultValue={initialData?.customSchemaJson ?? defaults.customSchemaJson}
                />
              </div>
            </div>
          </div>
        </section>
      </fieldset>

      {/* BOTTOM SAVE */}
      <div className="mt-6 flex flex-col justify-between gap-4 border border-black/5 bg-[#eee8e1] p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[12px] font-medium text-[#1d1d1b]">
            Film Settings
          </p>

          <p className="mt-1 text-[10px] text-black/40">
            Save film content and video information to PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={()=>save(true)} disabled={isPending} className="border border-black/10 bg-white px-5 py-3 text-[11px]">Save Draft</button>

          <button type="submit" disabled={isPending} className="bg-[#1d1d1b] px-6 py-3 text-[11px] font-medium text-white">{editing ? "Update Film" : "Publish Film"}
          </button>
        </div>
      </div>
    </form>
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
  defaultValue,
  placeholder,
  type = "text",
}: {
  label: string;
  defaultValue?: string;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <input
        name={filmFieldNames[label]} aria-label={label}
        type={type}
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
        name={filmFieldNames[label]} aria-label={label}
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
        name={filmFieldNames[label]} aria-label={label}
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



function SourceCard({
  title,
  description,
  active,
  onClick,
}: {
  title: string;
  description: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border p-5 text-left transition ${
        active
          ? "border-[#1d1d1b] bg-[#1d1d1b] text-white"
          : "border-black/10 bg-white text-[#1d1d1b]"
      }`}
    >
      <p className="text-[13px] font-medium">{title}</p>

      <p
        className={`mt-2 text-[10px] leading-5 ${
          active ? "text-white/55" : "text-black/40"
        }`}
      >
        {description}
      </p>
    </button>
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
        type="checkbox" name={filmFieldNames[label]} aria-label={label}
        defaultChecked={defaultChecked}
        className="mt-1"
      />
    </label>
  );
}
