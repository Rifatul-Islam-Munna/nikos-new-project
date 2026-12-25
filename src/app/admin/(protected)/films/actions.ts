"use server";
import prisma from "@/lib/prisma";
import {getCurrentAdmin} from "@/lib/admin-auth";
import {revalidatePath} from "next/cache";
import {Prisma} from "@/generated/prisma/client";
import {defaultFilmItem,filmVideoDefaults,type FilmEditorData} from "@/lib/film-editor-data";
import {normalizeFilmVideo} from "@/lib/film-video";
export async function saveFilmItem(data:FilmEditorData){
 if(!(await getCurrentAdmin()))return {success:false,message:"Unauthorized."};
 const defaults={...defaultFilmItem,...filmVideoDefaults};
 if(!data||Object.entries(defaults).some(([key,value])=>typeof data[key as keyof typeof defaults]!==typeof value))return {success:false,message:"Invalid film fields."};
 if(!data.title.trim()||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug))return {success:false,message:"Title and a valid lowercase slug are required."};
 if(!/^[0-9]+$/.test(data.sortOrder)||Number(data.sortOrder)>2147483647||!["draft","published","archived"].includes(data.status))return {success:false,message:"Invalid status or sort order."};
 if(!["UPLOAD","YOUTUBE","VIMEO"].includes(data.videoSource)||!["none","metadata","auto"].includes(data.preload))return {success:false,message:"Invalid video source or preload."};
 if(data.videoDuration&&(!/^\d+$/.test(data.videoDuration)||Number(data.videoDuration)>2147483647))return {success:false,message:"Video duration must be seconds."};
 const source=data.videoSource as "UPLOAD"|"YOUTUBE"|"VIMEO";
 const sourceValue=source==="UPLOAD"?data.uploadedVideoUrl||data.videoUrl:data.videoUrl;
 const normalized=normalizeFilmVideo(source,sourceValue);
 if(sourceValue.trim()&&!normalized)return {success:false,message:"Use a valid video URL or provider video ID."};
 if(data.coverImageUrl&&!/^\/(?!\/)/.test(data.coverImageUrl))return {success:false,message:"Use a local cover image URL."};
 for(const url of [data.canonicalUrl,data.ogImageUrl,data.twitterImageUrl])if(url&&!/^\/(?!\/)/.test(url)&&!/^https?:\/\//i.test(url))return {success:false,message:"Links must use site paths or http(s) URLs."};
 const eventDate=data.eventDate?new Date(data.eventDate):null;if(eventDate&&Number.isNaN(eventDate.getTime()))return {success:false,message:"Invalid event date."};
 let customSchemaJson:Prisma.InputJsonValue|typeof Prisma.DbNull=Prisma.DbNull;
 if(data.customSchemaJson.trim())try{const parsed=JSON.parse(data.customSchemaJson);if(!parsed||typeof parsed!=="object")throw new Error();customSchemaJson=parsed;}catch{return {success:false,message:"Invalid Schema JSON."};}
 if(data.categoryId&&!(await prisma.filmCategory.findUnique({where:{id:data.categoryId}})))return {success:false,message:"Category not found."};
 const old=data.id?await prisma.film.findUnique({where:{id:data.id}}):null;if(data.id&&!old)return {success:false,message:"Film not found."};
 const fields=Object.fromEntries(Object.keys(defaults).map(key=>[key,data[key as keyof typeof defaults]])) as typeof defaults;
 const itemData={...fields,videoSource:source,videoUrl:source==="UPLOAD"?null:normalized,uploadedVideoUrl:source==="UPLOAD"?normalized:null,videoDuration:data.videoDuration?Number(data.videoDuration):null,categoryId:data.categoryId||null,eventDate,sortOrder:Number(data.sortOrder),status:data.status.toUpperCase() as "DRAFT"|"PUBLISHED"|"ARCHIVED",customSchemaJson};
 try{const item=old?await prisma.film.update({where:{id:old.id},data:itemData}):await prisma.film.create({data:itemData});revalidatePath("/films");revalidatePath("/admin/films");revalidatePath(`/films/${item.slug}`);if(old)revalidatePath(`/films/${old.slug}`);revalidatePath(`/admin/films/${item.id}/edit`);return {success:true,message:"Film saved successfully.",id:item.id};}catch(error){if(error instanceof Prisma.PrismaClientKnownRequestError&&error.code==="P2002")return {success:false,message:"This slug is already in use."};throw error;}
}

export type FilmCategoryInput = { id?:string;name:string;slug:string;description:string;coverImageUrl:string;coverAlt:string;sortOrder:string;status:string;seoTitle:string;metaDescription:string;focusKeyword:string;canonicalUrl:string };
export async function saveFilmCategory(data: FilmCategoryInput) {
  if(!(await getCurrentAdmin())) return {success:false,message:"Unauthorized."};
  if(!data || ["name","slug","description","coverImageUrl","coverAlt","sortOrder","status","seoTitle","metaDescription","focusKeyword","canonicalUrl"].some(key=>typeof data[key as keyof FilmCategoryInput]!=="string")) return {success:false,message:"Invalid category fields."};
  if(!data.name.trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug) || !/^[0-9]+$/.test(data.sortOrder) || !["published","draft","archived"].includes(data.status)) return {success:false,message:"Name, valid slug, order and status are required."};
  if(data.coverImageUrl && !/^\/(?!\/)/.test(data.coverImageUrl)) return {success:false,message:"Use a local category cover URL."};
  if(data.canonicalUrl && !/^https?:\/\//i.test(data.canonicalUrl)) return {success:false,message:"Use an http(s) canonical URL."};
  if(data.id && !(await prisma.filmCategory.findUnique({where:{id:data.id}})))return {success:false,message:"Category not found."};
  const fields={name:data.name,slug:data.slug,description:data.description,coverImageUrl:data.coverImageUrl,coverAlt:data.coverAlt,sortOrder:Number(data.sortOrder),status:data.status.toUpperCase() as "PUBLISHED"|"DRAFT"|"ARCHIVED",seoTitle:data.seoTitle,metaDescription:data.metaDescription,focusKeyword:data.focusKeyword,canonicalUrl:data.canonicalUrl};
  try{if(data.id)await prisma.filmCategory.update({where:{id:data.id},data:fields});else await prisma.filmCategory.create({data:fields});}
  catch(error){if(error instanceof Prisma.PrismaClientKnownRequestError && error.code==="P2002")return {success:false,message:"This category slug is already in use."};throw error;}
  revalidatePath("/films");revalidatePath("/films/[slug]","page");revalidatePath("/admin/films/categories");revalidatePath("/admin/films");
  return {success:true,message:"Category saved successfully."};
}
export async function archiveFilmCategory(id:string){
  if(!(await getCurrentAdmin())) return {success:false,message:"Unauthorized."};
  const category=await prisma.filmCategory.findUnique({where:{id},include:{_count:{select:{films:true}}}});
  if(!category)return {success:false,message:"Category not found."};
  if(category._count.films)return {success:false,message:"Reassign the category's film items before archiving it."};
  await prisma.filmCategory.update({where:{id},data:{status:"ARCHIVED"}});
  revalidatePath("/films");revalidatePath("/admin/films/categories");
  return {success:true,message:"Category archived. Its data is retained."};
}
