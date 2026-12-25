import prisma from "@/lib/prisma";
import PortfolioPageEditor from "@/components/admin/portfolio/PortfolioPageEditor";
import {defaultPortfolioHero,defaultPortfolioCta,defaultPortfolioSeo,portfolioDefaults} from "@/lib/portfolio-page-defaults";
export default async function PortfolioPage(){
 const page=await prisma.page.findUnique({where:{key:"portfolio"},include:{sections:true,seo:true}});
 const sections=Object.fromEntries((page?.sections??[]).map(section=>[section.key,(section.content??{}) as Record<string,unknown>]));
 const seo={...portfolioDefaults(defaultPortfolioSeo,page?.seo as unknown as Record<string,unknown>),...portfolioDefaults({ogImageAlt:defaultPortfolioSeo.ogImageAlt,twitterImageAlt:defaultPortfolioSeo.twitterImageAlt},sections["seo-images"]),customSchemaJson:page?.seo?.customSchemaJson?JSON.stringify(page.seo.customSchemaJson,null,2):""};
 return <PortfolioPageEditor initialData={{hero:portfolioDefaults(defaultPortfolioHero,sections.hero),cta:portfolioDefaults(defaultPortfolioCta,sections.cta),seo,heroEnabled:page?.sections.find(section=>section.key==="hero")?.enabled!==false,ctaEnabled:page?.sections.find(section=>section.key==="cta")?.enabled!==false,published:page?.status==="PUBLISHED",showInNav:page?.showInNav??true}}/>;
}
