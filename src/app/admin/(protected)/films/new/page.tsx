import FilmForm from "@/components/admin/films/FilmForm";
import prisma from "@/lib/prisma";

export default async function AddFilmPage() {
  const categories = await prisma.filmCategory.findMany({orderBy:{sortOrder:"asc"}});
  
  return <FilmForm mode="create" categories={categories.map(c=>({id:c.id,name:c.name}))}  />;
}
