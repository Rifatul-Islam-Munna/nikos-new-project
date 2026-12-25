import { pageMetadata } from "@/lib/global-seo";
import { defaultAboutCtaContent, resolveAboutContent } from "@/lib/about-section-defaults";
import { getAboutPageData } from "@/lib/about-data";
import { notFound } from "next/navigation";
import type { Metadata, ResolvingMetadata } from "next";
import AboutHero from "@/components/about/AboutHero";
import AboutAwardsSocial from "@/components/about/AboutAwardsSocial";
import LetsTalkCTA from "@/components/shared/LetsTalkCTA";

export async function generateMetadata(_: unknown, parent: ResolvingMetadata): Promise<Metadata> {
  return pageMetadata("about", "/about", parent);
}

export default async function AboutPage() {
  const aboutData = await getAboutPageData();
  if (aboutData?.page.status && aboutData.page.status !== "PUBLISHED") notFound();
  const visible = (key: string) => !aboutData?.disabledSections.includes(key);
  const seo = aboutData?.seo;
  const schema = seo?.customSchemaJson ?? (seo?.schemaType ? {
    "@context": "https://schema.org",
    "@type": seo.schemaType,
    name: seo.seoTitle || aboutData?.page.title,
    ...(seo.canonicalUrl ? { url: seo.canonicalUrl } : {}),
    ...(seo.metaDescription ? { description: seo.metaDescription } : {}),
  } : null);
  return (
    <main>
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />}
      {visible("hero") && <AboutHero content={aboutData?.sections.hero} biography={aboutData?.sections.biography} showBiography={visible("biography")} />}
      <AboutAwardsSocial awards={aboutData?.sections.awards} social={aboutData?.sections["editorial-images"]} showAwards={visible("awards")} showSocial={visible("editorial-images")} />
      {visible("cta") && <LetsTalkCTA content={resolveAboutContent(defaultAboutCtaContent, aboutData?.sections.cta)} />}
    </main>
  );
}
