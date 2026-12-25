import prisma from "@/lib/prisma";
import FilmPageEditor from "@/components/admin/films/FilmPageEditor";
import {defaultFilmHero,defaultFilmCta,defaultFilmSeo,filmDefaults} from "@/lib/film-page-defaults";
export default async function FilmPage(){
 const page=await prisma.page.findUnique({where:{key:"films"},include:{sections:true,seo:true}});
 const sections=Object.fromEntries((page?.sections??[]).map(section=>[section.key,(section.content??{}) as Record<string,unknown>]));
 const seo={...filmDefaults(defaultFilmSeo,page?.seo as unknown as Record<string,unknown>),...filmDefaults({ogImageAlt:defaultFilmSeo.ogImageAlt,twitterImageAlt:defaultFilmSeo.twitterImageAlt},sections["seo-images"]),customSchemaJson:page?.seo?.customSchemaJson?JSON.stringify(page.seo.customSchemaJson,null,2):""};
 return <FilmPageEditor initialData={{hero:filmDefaults(defaultFilmHero,sections.hero),cta:filmDefaults(defaultFilmCta,sections.cta),seo,heroEnabled:page?.sections.find(section=>section.key==="hero")?.enabled!==false,ctaEnabled:page?.sections.find(section=>section.key==="cta")?.enabled!==false,published:page?.status==="PUBLISHED",showInNav:page?.showInNav??true}}/>;
}
