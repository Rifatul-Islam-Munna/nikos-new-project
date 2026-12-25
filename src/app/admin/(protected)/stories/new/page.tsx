import StoryForm from "@/components/admin/stories/StoryForm";
import prisma from "@/lib/prisma";

export default async function AddStoryPage() {
  const categories = await prisma.storyCategory.findMany({orderBy:{sortOrder:"asc"}});
  
  return <StoryForm mode="create" categories={categories.map(c=>({id:c.id,name:c.name}))}  />;
}
