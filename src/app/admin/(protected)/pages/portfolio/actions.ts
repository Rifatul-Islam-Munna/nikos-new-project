"use server";
import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import {defaultPortfolioHero,defaultPortfolioCta,defaultPortfolioSeo,type PortfolioPageEditorData} from "@/lib/portfolio-page-defaults";
export async function savePortfolioPage(data:PortfolioPageEditorData){
 if(!(await getCurrentAdmin()))return {success:false,message:"Unauthorized."};
 const valid=(value:unknown,defaults:object)=>!!value&&typeof value==="object"&&Object.entries(defaults).every(([key,example])=>typeof (value as Record<string,unknown>)[key]===typeof example);
 if(!data||!valid(data.hero,defaultPortfolioHero)||!valid(data.cta,defaultPortfolioCta)||!valid(data.seo,defaultPortfolioSeo)||[data.heroEnabled,data.ctaEnabled,data.published,data.showInNav].some(value=>typeof value!=="boolean"))return {success:false,message:"Invalid page fields."};
 if(data.cta.image&&!/^\/(?!\/)/.test(data.cta.image))return {success:false,message:"Use a local CTA image URL."};
 for(const url of [data.cta.buttonUrl,data.seo.canonicalUrl,data.seo.ogImageUrl,data.seo.twitterImageUrl])if(url&&!/^\/(?!\/)/.test(url)&&!/^https?:\/\//i.test(url))return {success:false,message:"Use site paths or http(s) URLs."};
 if(!["summary","summary_large_image"].includes(data.seo.twitterCard))return {success:false,message:"Invalid Twitter card."};
 let customSchemaJson:Prisma.InputJsonValue|typeof Prisma.DbNull=Prisma.DbNull;
 if(data.seo.customSchemaJson.trim())try{const parsed=JSON.parse(data.seo.customSchemaJson);if(!parsed||typeof parsed!=="object")throw new Error();customSchemaJson=parsed;}catch{return {success:false,message:"Invalid Schema JSON."};}
 const page=await prisma.page.findUnique({where:{key:"portfolio"},include:{sections:true}});if(!page)return {success:false,message:"Portfolio page not found."};
 const {ogImageAlt,twitterImageAlt,...seoFields}=data.seo;
 await prisma.$transaction(async tx=>{
  await tx.page.update({where:{id:page.id},data:{status:data.published?"PUBLISHED":"DRAFT",showInNav:data.showInNav}});
  for(const [key,content,order,enabled] of [["hero",data.hero,0,data.heroEnabled],["cta",data.cta,5,data.ctaEnabled],["seo-images",{ogImageAlt,twitterImageAlt},6,true]] as const){
   const existing=page.sections.find(section=>section.key===key);const merged={...(existing?.content&&typeof existing.content==="object"&&!Array.isArray(existing.content)?existing.content:{}),...content};
   await tx.pageSection.upsert({where:{pageId_key:{pageId:page.id,key}},update:{content:merged,enabled,sortOrder:order},create:{pageId:page.id,key,sectionType:key,label:key,content:merged,enabled,sortOrder:order}});
  }
  const seoData={...seoFields,customSchemaJson};await tx.pageSeo.upsert({where:{pageId:page.id},update:seoData,create:{pageId:page.id,...seoData}});
 });
 revalidatePath("/portfolio");revalidatePath("/portfolio/[slug]","page");revalidatePath("/admin/pages/portfolio");return {success:true,message:"Portfolio page saved successfully."};
}
