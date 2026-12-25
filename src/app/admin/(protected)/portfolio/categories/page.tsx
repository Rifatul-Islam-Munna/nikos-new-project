import prisma from "@/lib/prisma";
import PortfolioCategoriesEditor from "@/components/admin/portfolio/PortfolioCategoriesEditor";
export default async function PortfolioCategoriesPage(){
 const categories=await prisma.portfolioCategory.findMany({orderBy:{sortOrder:"asc"}});
 return <PortfolioCategoriesEditor initialCategories={categories.map(c=>({id:c.id,name:c.name,slug:c.slug,description:c.description??"",cover:c.coverImageUrl??"",coverAlt:c.coverAlt??"",sortOrder:c.sortOrder,status:(c.status[0]+c.status.slice(1).toLowerCase()) as "Published"|"Draft"|"Archived",seoTitle:c.seoTitle??"",metaDescription:c.metaDescription??"",focusKeyword:c.focusKeyword??"",canonicalUrl:c.canonicalUrl??""}))} />;
}
