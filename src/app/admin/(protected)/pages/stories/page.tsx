import prisma from "@/lib/prisma";
import StoryPageEditor from "@/components/admin/stories/StoryPageEditor";
import {defaultStoryHero,defaultStoryCta,defaultStorySeo,storyDefaults} from "@/lib/story-page-defaults";
export default async function StoryPage(){
 const page=await prisma.page.findUnique({where:{key:"stories"},include:{sections:true,seo:true}});
 const sections=Object.fromEntries((page?.sections??[]).map(section=>[section.key,(section.content??{}) as Record<string,unknown>]));
 const seo={...storyDefaults(defaultStorySeo,page?.seo as unknown as Record<string,unknown>),...storyDefaults({ogImageAlt:defaultStorySeo.ogImageAlt,twitterImageAlt:defaultStorySeo.twitterImageAlt},sections["seo-images"]),customSchemaJson:page?.seo?.customSchemaJson?JSON.stringify(page.seo.customSchemaJson,null,2):""};
 return <StoryPageEditor initialData={{hero:storyDefaults(defaultStoryHero,sections.hero),cta:storyDefaults(defaultStoryCta,sections.cta),seo,heroEnabled:page?.sections.find(section=>section.key==="hero")?.enabled!==false,ctaEnabled:page?.sections.find(section=>section.key==="cta")?.enabled!==false,published:page?.status==="PUBLISHED",showInNav:page?.showInNav??true}}/>;
}
