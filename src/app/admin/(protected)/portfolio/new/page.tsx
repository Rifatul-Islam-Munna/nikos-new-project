import PortfolioForm from "@/components/admin/portfolio/PortfolioForm";
import prisma from "@/lib/prisma";

export default async function AddPortfolioPage() {
  const categories = await prisma.portfolioCategory.findMany({orderBy:{sortOrder:"asc"}});
  
  return <PortfolioForm mode="create" categories={categories.map(c=>({id:c.id,name:c.name}))}  />;
}
