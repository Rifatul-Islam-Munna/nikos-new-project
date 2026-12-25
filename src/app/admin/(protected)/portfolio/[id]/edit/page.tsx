import PortfolioForm from "@/components/admin/portfolio/PortfolioForm";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { defaultPortfolioItem } from "@/lib/portfolio-editor-data";
export default async function EditPortfolioPage({ params }: { params: Promise<{id:string}> }) {
  const categories = await prisma.portfolioCategory.findMany({orderBy:{sortOrder:"asc"}});
  const { id } = await params;
  const item = await prisma.portfolioItem.findUnique({where:{id},include:{gallery:{orderBy:{sortOrder:"asc"}}}});
  if(!item) notFound();
  const initialData = { ...defaultPortfolioItem, ...Object.fromEntries(Object.keys(defaultPortfolioItem).map(key => [key, item[key as keyof typeof item] ?? defaultPortfolioItem[key as keyof typeof defaultPortfolioItem]])), id:item.id, sortOrder:String(item.sortOrder), status:item.status.toLowerCase(), eventDate:item.eventDate?.toISOString().slice(0,10)??"", customSchemaJson:item.customSchemaJson?JSON.stringify(item.customSchemaJson,null,2):"", gallery:item.gallery.map(image => ({id:image.id,imageUrl:image.imageUrl,altText:image.altText??"",caption:image.caption??"",linkUrl:image.linkUrl??"",linkTarget:image.linkTarget})) };
  return <PortfolioForm mode="edit" categories={categories.map(c=>({id:c.id,name:c.name}))} initialData={initialData} />;
}
