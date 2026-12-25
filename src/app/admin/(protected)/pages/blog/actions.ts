"use server";
import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import {defaultBlogHero,defaultBlogCta,defaultBlogSeo,type BlogPageEditorData} from "@/lib/blog-page-defaults";
export async function saveBlogPage(data:BlogPageEditorData){
 if(!(await getCurrentAdmin()))return {success:false,message:"Unauthorized."};
 const valid=(value:unknown,defaults:object)=>!!value&&typeof value==="object"&&Object.entries(defaults).every(([key,example])=>typeof (value as Record<string,unknown>)[key]===typeof example);
 if(!data||!valid(data.hero,defaultBlogHero)||!valid(data.cta,defaultBlogCta)||!valid(data.seo,defaultBlogSeo)||[data.featuredEnabled,data.heroEnabled,data.ctaEnabled,data.published,data.showInNav].some(value=>typeof value!=="boolean"))return {success:false,message:"Invalid page fields."};
 if(data.cta.image&&!/^\/(?!\/)/.test(data.cta.image))return {success:false,message:"Use a local CTA image URL."};
 for(const url of [data.cta.buttonUrl,data.seo.canonicalUrl,data.seo.ogImageUrl,data.seo.twitterImageUrl])if(url&&!/^\/(?!\/)/.test(url)&&!/^https?:\/\//i.test(url))return {success:false,message:"Use site paths or http(s) URLs."};
 if(!["summary","summary_large_image"].includes(data.seo.twitterCard))return {success:false,message:"Invalid Twitter card."};
 let customSchemaJson:Prisma.InputJsonValue|typeof Prisma.DbNull=Prisma.DbNull;
 if(data.seo.customSchemaJson.trim())try{const parsed=JSON.parse(data.seo.customSchemaJson);if(!parsed||typeof parsed!=="object")throw new Error();customSchemaJson=parsed;}catch{return {success:false,message:"Invalid Schema JSON."};}
 const page=await prisma.page.findUnique({where:{key:"blog"},include:{sections:true}});if(!page)return {success:false,message:"Blog page not found."};
 const seoInput=Object.fromEntries(Object.keys(defaultBlogSeo).map(key=>[key,data.seo[key as keyof typeof defaultBlogSeo]])) as typeof defaultBlogSeo;
 const {ogImageAlt,twitterImageAlt,...seoFields}=seoInput;
 await prisma.$transaction(async tx=>{
  await tx.page.update({where:{id:page.id},data:{status:data.published?"PUBLISHED":"DRAFT",showInNav:data.showInNav}});
  for(const [key,content,order,enabled] of [["hero",Object.fromEntries(Object.keys(defaultBlogHero).map(key=>[key,data.hero[key as keyof typeof defaultBlogHero]])),0,data.heroEnabled],["featured",{},1,data.featuredEnabled],["cta",Object.fromEntries(Object.keys(defaultBlogCta).map(key=>[key,data.cta[key as keyof typeof defaultBlogCta]])),7,data.ctaEnabled],["seo-images",{ogImageAlt,twitterImageAlt},8,true]] as const){
   const existing=page.sections.find(section=>section.key===key);const merged={...(existing?.content&&typeof existing.content==="object"&&!Array.isArray(existing.content)?existing.content:{}),...content};
   await tx.pageSection.upsert({where:{pageId_key:{pageId:page.id,key}},update:{content:merged,enabled,sortOrder:order},create:{pageId:page.id,key,sectionType:key,label:key,content:merged,enabled,sortOrder:order}});
  }
  const seoData={...seoFields,customSchemaJson};await tx.pageSeo.upsert({where:{pageId:page.id},update:seoData,create:{pageId:page.id,...seoData}});
 });
 revalidatePath("/blog");revalidatePath("/blog/[slug]","page");revalidatePath("/admin/pages/blog");return {success:true,message:"Blog page saved successfully."};
}
