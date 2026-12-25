import FilmForm from "@/components/admin/films/FilmForm";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { defaultFilmItem,filmVideoDefaults } from "@/lib/film-editor-data";
export default async function EditFilmPage({ params }: { params: Promise<{id:string}> }) {
  const categories = await prisma.filmCategory.findMany({orderBy:{sortOrder:"asc"}});
  const { id } = await params;
  const item = await prisma.film.findUnique({where:{id}});
  if(!item) notFound();
  const initialData = { ...defaultFilmItem,...filmVideoDefaults, ...Object.fromEntries(Object.keys(defaultFilmItem).map(key => [key, item[key as keyof typeof item] ?? defaultFilmItem[key as keyof typeof defaultFilmItem]])), ...Object.fromEntries(Object.keys(filmVideoDefaults).map(key=>[key,item[key as keyof typeof item]??filmVideoDefaults[key as keyof typeof filmVideoDefaults]])),videoDuration:item.videoDuration==null?"":String(item.videoDuration),id:item.id, sortOrder:String(item.sortOrder), status:item.status.toLowerCase(), eventDate:item.eventDate?.toISOString().slice(0,10)??"", customSchemaJson:item.customSchemaJson?JSON.stringify(item.customSchemaJson,null,2):"" };
  return <FilmForm mode="edit" categories={categories.map(c=>({id:c.id,name:c.name}))} initialData={initialData} />;
}
