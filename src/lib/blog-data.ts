import {cache} from "react";
import prisma from "@/lib/prisma";
const publicWhere=()=>({status:"PUBLISHED" as const,AND:[{OR:[{categoryId:null},{category:{status:"PUBLISHED" as const}}]},{OR:[{publishedAt:null},{publishedAt:{lte:new Date()}}]},{OR:[{scheduledAt:null},{scheduledAt:{lte:new Date()}}]}]});
export const getBlogListing=cache(async(category?:string,tag?:string)=>{
 const [items,categories,tags,page]=await Promise.all([
  prisma.blogPost.findMany({where:{...publicWhere(),...(category?{category:{slug:category,status:"PUBLISHED"}}:{}),...(tag?{tags:{some:{slug:tag}}}:{})},include:{category:true,tags:true},orderBy:[{sortOrder:"asc"},{publishedAt:"desc"},{id:"asc"}]}),
  prisma.blogCategory.findMany({where:{status:"PUBLISHED"},orderBy:[{sortOrder:"asc"},{id:"asc"}]}),prisma.blogTag.findMany({orderBy:{name:"asc"}}),
  prisma.page.findUnique({where:{key:"blog"},include:{sections:true,seo:true}})
 ]);
 return {items,categories,tags,page,sections:Object.fromEntries((page?.sections??[]).map(section=>[section.key,(section.content??{}) as Record<string,unknown>]))};
});
const bySlug=cache(async(slug:string)=>prisma.blogPost.findFirst({where:{...publicWhere(),slug},include:{category:true,tags:true}}));
export const getBlogPost=cache(async(slug:string)=>await bySlug(slug)??(slug==="golden-hour-wedding-photography"?await bySlug("golden-hour-wedding-photos"):null));
export function blogDate(date:Date|null){return date?new Intl.DateTimeFormat("en-US",{month:"long",day:"2-digit",year:"numeric",timeZone:"UTC"}).format(date):"";}
