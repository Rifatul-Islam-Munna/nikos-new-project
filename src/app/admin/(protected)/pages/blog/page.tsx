import prisma from "@/lib/prisma";
import BlogPageEditor from "@/components/admin/blog/BlogPageEditor";
import {defaultBlogHero,defaultBlogCta,defaultBlogSeo,blogDefaults} from "@/lib/blog-page-defaults";
export default async function BlogPage(){
 const page=await prisma.page.findUnique({where:{key:"blog"},include:{sections:true,seo:true}});
 const sections=Object.fromEntries((page?.sections??[]).map(section=>[section.key,(section.content??{}) as Record<string,unknown>]));
 const seo={...blogDefaults(defaultBlogSeo,page?.seo as unknown as Record<string,unknown>),...blogDefaults({ogImageAlt:defaultBlogSeo.ogImageAlt,twitterImageAlt:defaultBlogSeo.twitterImageAlt},sections["seo-images"]),customSchemaJson:page?.seo?.customSchemaJson?JSON.stringify(page.seo.customSchemaJson,null,2):""};
 return <BlogPageEditor initialData={{hero:blogDefaults(defaultBlogHero,sections.hero),cta:blogDefaults(defaultBlogCta,sections.cta),seo,featuredEnabled:page?.sections.find(section=>section.key==="featured")?.enabled!==false,heroEnabled:page?.sections.find(section=>section.key==="hero")?.enabled!==false,ctaEnabled:page?.sections.find(section=>section.key==="cta")?.enabled!==false,published:page?.status==="PUBLISHED",showInNav:page?.showInNav??true}}/>;
}
