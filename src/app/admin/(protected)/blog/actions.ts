"use server";
import prisma from "@/lib/prisma";
import {getCurrentAdmin} from "@/lib/admin-auth";
import {revalidatePath} from "next/cache";
import {Prisma} from "@/generated/prisma/client";
import {defaultBlogItem,type BlogEditorData} from "@/lib/blog-editor-data";
export async function saveBlogPost(data:BlogEditorData){
 if(!(await getCurrentAdmin()))return {success:false,message:"Unauthorized."};
 if(!data||Object.entries(defaultBlogItem).some(([key,value])=>typeof data[key as keyof typeof defaultBlogItem]!==typeof value))return {success:false,message:"Invalid article fields."};
 if(!data.title.trim()||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug))return {success:false,message:"Title and a valid lowercase slug are required."};
 if(!/^\d+$/.test(data.sortOrder)||Number(data.sortOrder)>2147483647||!["draft","published","archived"].includes(data.status))return {success:false,message:"Invalid status or sort order."};
 if(!Array.isArray(data.tagIds)||data.tagIds.some(id=>typeof id!=="string")||new Set(data.tagIds).size!==data.tagIds.length)return {success:false,message:"Invalid tags."};
 if(await prisma.blogTag.count({where:{id:{in:data.tagIds}}})!==data.tagIds.length)return {success:false,message:"Tag not found."};
 if(data.categoryId&&!(await prisma.blogCategory.findUnique({where:{id:data.categoryId}})))return {success:false,message:"Category not found."};
 if(data.coverImageUrl&&!/^\/(?!\/)/.test(data.coverImageUrl))return {success:false,message:"Use a local cover image URL."};
 for(const url of [data.canonicalUrl,data.ogImageUrl,data.twitterImageUrl])if(url&&!/^\/(?!\/)/.test(url)&&!/^https?:\/\//i.test(url))return {success:false,message:"Links must use site paths or http(s) URLs."};
 const old=data.id?await prisma.blogPost.findUnique({where:{id:data.id}}):null;if(data.id&&!old)return {success:false,message:"Article not found."};
 const publishedAt=old?.publishedAt&&data.publishedAt===old.publishedAt.toISOString().slice(0,10)?old.publishedAt:data.publishedAt?new Date(data.publishedAt):null,scheduledAt=data.scheduledAt?new Date(data.scheduledAt):null;
 if([publishedAt,scheduledAt].some(date=>date&&Number.isNaN(date.getTime())))return {success:false,message:"Invalid publication date."};
 if(data.status==="published"&&!publishedAt&&!scheduledAt)return {success:false,message:"Choose a publication date."};
 let customSchemaJson:Prisma.InputJsonValue|typeof Prisma.DbNull=Prisma.DbNull;
 if(data.customSchemaJson.trim())try{const parsed=JSON.parse(data.customSchemaJson);if(!parsed||typeof parsed!=="object")throw new Error();customSchemaJson=parsed;}catch{return {success:false,message:"Invalid Schema JSON."};}

 const fields=Object.fromEntries(Object.keys(defaultBlogItem).map(key=>[key,data[key as keyof typeof defaultBlogItem]])) as typeof defaultBlogItem;
 const postData={...fields,publishedAt,scheduledAt,categoryId:data.categoryId||null,status:data.status.toUpperCase() as "PUBLISHED"|"DRAFT"|"ARCHIVED",sortOrder:Number(data.sortOrder),tags:{set:data.tagIds.map(id=>({id}))},customSchemaJson};
 try{const post=old?await prisma.blogPost.update({where:{id:old.id},data:postData}):await prisma.blogPost.create({data:{...postData,tags:{connect:data.tagIds.map(id=>({id}))}}});revalidatePath("/blog");revalidatePath("/admin/blog");revalidatePath(`/blog/${post.slug}`);if(old)revalidatePath(`/blog/${old.slug}`);revalidatePath(`/admin/blog/${post.id}/edit`);return {success:true,message:"Article saved successfully.",id:post.id};}catch(error){if(error instanceof Prisma.PrismaClientKnownRequestError&&error.code==="P2002")return {success:false,message:"This slug is already in use."};throw error;}
}
export async function saveBlogTag(data:{id?:string;name:string;slug:string}){
 if(!(await getCurrentAdmin()))return {success:false,message:"Unauthorized."};
 if(!data||typeof data.name!=="string"||typeof data.slug!=="string"||!data.name.trim()||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug))return {success:false,message:"Name and valid slug are required."};
 if(data.id&&!(await prisma.blogTag.findUnique({where:{id:data.id}})))return {success:false,message:"Tag not found."};
 try{const fields={name:data.name,slug:data.slug};if(data.id)await prisma.blogTag.update({where:{id:data.id},data:fields});else await prisma.blogTag.create({data:fields});}catch(error){if(error instanceof Prisma.PrismaClientKnownRequestError&&error.code==="P2002")return {success:false,message:"This tag slug is already in use."};throw error;}
 revalidatePath("/admin/blog/tags");revalidatePath("/blog");revalidatePath("/blog/[slug]","page");return {success:true,message:"Tag saved successfully."};
}

export async function archiveBlogPost(id:string):Promise<void>{
 if(!(await getCurrentAdmin()))throw new Error("Unauthorized.");
 const post=await prisma.blogPost.findUnique({where:{id}});
 if(!post)throw new Error("Article not found.");
 await prisma.blogPost.update({where:{id},data:{status:"ARCHIVED"}});
 revalidatePath("/blog");revalidatePath(`/blog/${post.slug}`);revalidatePath("/admin/blog");revalidatePath(`/admin/blog/${id}/edit`);
}

export type BlogCategoryInput = { id?:string;name:string;slug:string;description:string;sortOrder:string;status:string;seoTitle:string;metaDescription:string;focusKeyword:string;canonicalUrl:string };
export async function saveBlogCategory(data: BlogCategoryInput) {
  if(!(await getCurrentAdmin())) return {success:false,message:"Unauthorized."};
  if(!data || ["name","slug","description","sortOrder","status","seoTitle","metaDescription","focusKeyword","canonicalUrl"].some(key=>typeof data[key as keyof BlogCategoryInput]!=="string")) return {success:false,message:"Invalid category fields."};
  if(!data.name.trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug) || !/^[0-9]+$/.test(data.sortOrder) || !["published","draft","archived"].includes(data.status)) return {success:false,message:"Name, valid slug, order and status are required."};
  if(data.canonicalUrl && !/^https?:\/\//i.test(data.canonicalUrl)) return {success:false,message:"Use an http(s) canonical URL."};
  if(data.id && !(await prisma.blogCategory.findUnique({where:{id:data.id}})))return {success:false,message:"Category not found."};
  const fields={name:data.name,slug:data.slug,description:data.description,sortOrder:Number(data.sortOrder),status:data.status.toUpperCase() as "PUBLISHED"|"DRAFT"|"ARCHIVED",seoTitle:data.seoTitle,metaDescription:data.metaDescription,focusKeyword:data.focusKeyword,canonicalUrl:data.canonicalUrl};
  try{if(data.id)await prisma.blogCategory.update({where:{id:data.id},data:fields});else await prisma.blogCategory.create({data:fields});}
  catch(error){if(error instanceof Prisma.PrismaClientKnownRequestError && error.code==="P2002")return {success:false,message:"This category slug is already in use."};throw error;}
  revalidatePath("/blog");revalidatePath("/blog/[slug]","page");revalidatePath("/admin/blog/categories");revalidatePath("/admin/blog");
  return {success:true,message:"Category saved successfully."};
}
export async function archiveBlogCategory(id:string){
  if(!(await getCurrentAdmin())) return {success:false,message:"Unauthorized."};
  const category=await prisma.blogCategory.findUnique({where:{id},include:{_count:{select:{posts:true}}}});
  if(!category)return {success:false,message:"Category not found."};
  if(category._count.posts)return {success:false,message:"Reassign the category's blog items before archiving it."};
  await prisma.blogCategory.update({where:{id},data:{status:"ARCHIVED"}});
  revalidatePath("/blog");revalidatePath("/admin/blog/categories");
  return {success:true,message:"Category archived. Its data is retained."};
}
