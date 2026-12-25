"use server";

import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { defaultStoryItem, type StoryEditorData } from "@/lib/story-editor-data";

export async function saveStoryItem(data: StoryEditorData) {
  if (!(await getCurrentAdmin())) return { success: false, message: "Unauthorized." };
  if (!data || Object.entries(defaultStoryItem).some(([key,value]) => typeof data[key as keyof typeof defaultStoryItem] !== typeof value)) return { success: false, message: "Invalid story fields." };
  if (!data.title.trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)) return { success: false, message: "Title and a valid lowercase slug are required." };
  if (!/^[0-9]+$/.test(data.sortOrder) || !["draft", "published", "archived"].includes(data.status)) return { success: false, message: "Invalid status or sort order." };
  if (data.coverImageUrl && !/^\/(?!\/)/.test(data.coverImageUrl)) return { success: false, message: "Use a local cover image URL." };
  if (!Array.isArray(data.gallery) || data.gallery.some(image => !image || typeof image.imageUrl !== "string" || !/^\/(?!\/)/.test(image.imageUrl) || typeof image.altText !== "string" || !image.altText.trim() || typeof image.caption !== "string" || typeof image.linkUrl !== "string" || !["SAME_TAB","NEW_TAB"].includes(image.linkTarget))) return { success: false, message: "Invalid gallery data." };
  for (const url of [data.canonicalUrl, data.ogImageUrl, data.twitterImageUrl, ...data.gallery.map(image => image.linkUrl)]) if (url && !/^\/(?!\/)/.test(url) && !/^https?:\/\//i.test(url)) return { success: false, message: "Links must use site paths or http(s) URLs." };
  const eventDate = data.eventDate ? new Date(data.eventDate) : null;
  if (eventDate && Number.isNaN(eventDate.getTime())) return { success: false, message: "Invalid event date." };
  let customSchemaJson: Prisma.InputJsonValue | typeof Prisma.DbNull = Prisma.DbNull;
  if (data.customSchemaJson.trim()) { try { const parsed = JSON.parse(data.customSchemaJson); if (!parsed || typeof parsed !== "object") throw new Error(); customSchemaJson = parsed; } catch { return { success: false, message: "Invalid Schema JSON." }; } }
  if (data.categoryId && !(await prisma.storyCategory.findUnique({where:{id:data.categoryId}}))) return { success: false, message: "Category not found." };
  const old = data.id ? await prisma.story.findUnique({ where: { id: data.id }, include: { gallery: true } }) : null;
  if (data.id && !old) return { success: false, message: "Story not found." };
  const retainedIds = data.gallery.flatMap(image => image.id ? [image.id] : []);
  if (new Set(retainedIds).size !== retainedIds.length || retainedIds.some(id => !old?.gallery.some(image => image.id === id))) return { success: false, message: "Gallery image does not belong to this story." };
  const fields = Object.fromEntries(Object.keys(defaultStoryItem).map(key => [key, data[key as keyof typeof defaultStoryItem]])) as typeof defaultStoryItem;
  const itemData = { ...fields, categoryId: data.categoryId || null, eventDate, sortOrder: Number(data.sortOrder), status: data.status.toUpperCase() as "DRAFT" | "PUBLISHED" | "ARCHIVED", customSchemaJson };
  try {
    const saved = await prisma.$transaction(async tx => {
      const item = old ? await tx.story.update({where:{id:old.id},data:itemData}) : await tx.story.create({data:itemData});
      await tx.storyGalleryImage.deleteMany({where:{storyId:item.id,id:{notIn:retainedIds}}});
      for (let index=0;index<data.gallery.length;index++) {
        const input = data.gallery[index];
        const id = input.id;
        const image = { imageUrl: input.imageUrl, altText: input.altText, caption: input.caption, linkUrl: input.linkUrl, linkTarget: input.linkTarget };
        if (id) await tx.storyGalleryImage.update({where:{id,storyId:item.id},data:{...image,sortOrder:index}});
        else await tx.storyGalleryImage.create({data:{...image,storyId:item.id,sortOrder:index}});
      }
      return { ...item, gallery: await tx.storyGalleryImage.findMany({where:{storyId:item.id},orderBy:{sortOrder:"asc"}}) };
    }, { timeout: 30000 });
    revalidatePath("/stories"); revalidatePath("/admin/stories");
    revalidatePath(`/stories/${saved.slug}`);
    if(old) revalidatePath(`/stories/${old.slug}`);
    revalidatePath(`/admin/stories/${saved.id}/edit`);
    return { success: true, message: "Story saved successfully.", id: saved.id, gallery: saved.gallery.map(image => ({id:image.id,imageUrl:image.imageUrl,altText:image.altText??"",caption:image.caption??"",linkUrl:image.linkUrl??"",linkTarget:image.linkTarget})) };
  } catch (error) { if(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return { success:false,message:"This slug is already in use." }; throw error; }
}

export async function archiveStoryItem(id: string) {
  if (!(await getCurrentAdmin())) return { success: false, message: "Unauthorized." };
  const item = await prisma.story.findUnique({where:{id}});
  if(!item) return {success:false,message:"Story not found."};
  await prisma.story.update({where:{id},data:{status:"ARCHIVED"}});
  revalidatePath("/stories"); revalidatePath(`/stories/${item.slug}`); revalidatePath("/admin/stories");
  return {success:true,message:"Story archived. Gallery files retained."};
}

export type StoryCategoryInput = { id?:string;name:string;slug:string;description:string;coverImageUrl:string;coverAlt:string;sortOrder:string;status:string;seoTitle:string;metaDescription:string;focusKeyword:string;canonicalUrl:string };
export async function saveStoryCategory(data: StoryCategoryInput) {
  if(!(await getCurrentAdmin())) return {success:false,message:"Unauthorized."};
  if(!data || ["name","slug","description","coverImageUrl","coverAlt","sortOrder","status","seoTitle","metaDescription","focusKeyword","canonicalUrl"].some(key=>typeof data[key as keyof StoryCategoryInput]!=="string")) return {success:false,message:"Invalid category fields."};
  if(!data.name.trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug) || !/^[0-9]+$/.test(data.sortOrder) || !["published","draft","archived"].includes(data.status)) return {success:false,message:"Name, valid slug, order and status are required."};
  if(data.coverImageUrl && !/^\/(?!\/)/.test(data.coverImageUrl)) return {success:false,message:"Use a local category cover URL."};
  if(data.canonicalUrl && !/^https?:\/\//i.test(data.canonicalUrl)) return {success:false,message:"Use an http(s) canonical URL."};
  if(data.id && !(await prisma.storyCategory.findUnique({where:{id:data.id}})))return {success:false,message:"Category not found."};
  const fields={name:data.name,slug:data.slug,description:data.description,coverImageUrl:data.coverImageUrl,coverAlt:data.coverAlt,sortOrder:Number(data.sortOrder),status:data.status.toUpperCase() as "PUBLISHED"|"DRAFT"|"ARCHIVED",seoTitle:data.seoTitle,metaDescription:data.metaDescription,focusKeyword:data.focusKeyword,canonicalUrl:data.canonicalUrl};
  try{if(data.id)await prisma.storyCategory.update({where:{id:data.id},data:fields});else await prisma.storyCategory.create({data:fields});}
  catch(error){if(error instanceof Prisma.PrismaClientKnownRequestError && error.code==="P2002")return {success:false,message:"This category slug is already in use."};throw error;}
  revalidatePath("/stories");revalidatePath("/stories/[slug]","page");revalidatePath("/admin/stories/categories");revalidatePath("/admin/stories");
  return {success:true,message:"Category saved successfully."};
}
export async function archiveStoryCategory(id:string){
  if(!(await getCurrentAdmin())) return {success:false,message:"Unauthorized."};
  const category=await prisma.storyCategory.findUnique({where:{id},include:{_count:{select:{stories:true}}}});
  if(!category)return {success:false,message:"Category not found."};
  if(category._count.stories)return {success:false,message:"Reassign the category's story items before archiving it."};
  await prisma.storyCategory.update({where:{id},data:{status:"ARCHIVED"}});
  revalidatePath("/stories");revalidatePath("/admin/stories/categories");
  return {success:true,message:"Category archived. Its data is retained."};
}
