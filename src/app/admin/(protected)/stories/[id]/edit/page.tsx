import StoryForm from "@/components/admin/stories/StoryForm";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { defaultStoryItem } from "@/lib/story-editor-data";
export default async function EditStoryPage({ params }: { params: Promise<{id:string}> }) {
  const categories = await prisma.storyCategory.findMany({orderBy:{sortOrder:"asc"}});
  const { id } = await params;
  const item = await prisma.story.findUnique({where:{id},include:{gallery:{orderBy:{sortOrder:"asc"}}}});
  if(!item) notFound();
  const initialData = { ...defaultStoryItem, ...Object.fromEntries(Object.keys(defaultStoryItem).map(key => [key, item[key as keyof typeof item] ?? defaultStoryItem[key as keyof typeof defaultStoryItem]])), id:item.id, sortOrder:String(item.sortOrder), status:item.status.toLowerCase(), eventDate:item.eventDate?.toISOString().slice(0,10)??"", customSchemaJson:item.customSchemaJson?JSON.stringify(item.customSchemaJson,null,2):"", gallery:item.gallery.map(image => ({id:image.id,imageUrl:image.imageUrl,altText:image.altText??"",caption:image.caption??"",linkUrl:image.linkUrl??"",linkTarget:image.linkTarget})) };
  return <StoryForm mode="edit" categories={categories.map(c=>({id:c.id,name:c.name}))} initialData={initialData} />;
}
