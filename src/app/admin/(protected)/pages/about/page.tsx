import AboutSeoEditor from "@/components/admin/pages/AboutSeoEditor";
import AboutSettingsEditor from "@/components/admin/pages/AboutSettingsEditor";
import AboutAwardsEditor from "@/components/admin/pages/AboutAwardsEditor";
import AboutSocialEditor from "@/components/admin/pages/AboutSocialEditor";
import AboutCtaEditor from "@/components/admin/pages/AboutCtaEditor";
import AboutHeroEditor from "@/components/admin/pages/AboutHeroEditor";
import AboutBiographyEditor from "@/components/admin/pages/AboutBiographyEditor";
import { getAboutPageData } from "@/lib/about-data";
import { defaultAboutHeroContent, defaultAboutBiographyContent, defaultAboutAwardsContent, defaultAboutCtaContent, defaultAboutSeoContent, resolveAboutSocialContent, resolveAboutContent } from "@/lib/about-section-defaults";


import Link from "next/link";

export default async function AboutPageEditor() {
  const aboutData = await getAboutPageData(true);
  const seo = { ...resolveAboutContent(defaultAboutSeoContent, aboutData?.seo as unknown as Record<string, unknown>), ...resolveAboutContent({ ogImageAlt: defaultAboutSeoContent.ogImageAlt, twitterImageAlt: defaultAboutSeoContent.twitterImageAlt }, aboutData?.sections["seo-images"]), customSchemaJson: aboutData?.seo?.customSchemaJson ? JSON.stringify(aboutData.seo.customSchemaJson, null, 2) : "" };
  const enabled = (key: string) => !aboutData?.disabledSections.includes(key);
  return (
    <div className="pb-20">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.15em] text-black/35">
            <Link href="/admin/pages" className="hover:text-black">
              Pages
            </Link>

            <span>/</span>

            <span>About</span>
          </div>

          <h1 className="mt-3 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            About Page
          </h1>

          <p className="mt-2 max-w-3xl text-[13px] leading-6 text-black/45">
            Manage the About page content, photography philosophy, profile
            imagery, CTA and SEO settings without changing the frontend layout.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href="/about"
            target="_blank"
            rel="noreferrer"
            className="border border-black/10 bg-white px-4 py-2.5 text-[11px]"
          >
            View Page
          </a>

          <a href="#about-hero" className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white">Edit Sections</a>
        </div>
      </div>

      <div className="space-y-6">
        <AboutSettingsEditor initialData={{ published: aboutData?.page.status === "PUBLISHED", showInNav: aboutData?.page.showInNav ?? true }} />

        <AboutHeroEditor initialData={resolveAboutContent(defaultAboutHeroContent, aboutData?.sections.hero)} initialEnabled={enabled("hero")} />
        <AboutBiographyEditor initialData={resolveAboutContent(defaultAboutBiographyContent, aboutData?.sections.biography)} initialEnabled={enabled("biography")} />

        <AboutAwardsEditor initialData={resolveAboutContent(defaultAboutAwardsContent, aboutData?.sections.awards)} initialEnabled={enabled("awards")} />
        <AboutSocialEditor initialData={resolveAboutSocialContent(aboutData?.sections["editorial-images"])} initialEnabled={enabled("editorial-images")} />
        <AboutCtaEditor initialData={resolveAboutContent(defaultAboutCtaContent, aboutData?.sections.cta)} initialEnabled={enabled("cta")} />

        <AboutSeoEditor initialData={seo} />
      </div>

      {/* BOTTOM SAVE */}
      <div className="mt-6 flex flex-col justify-between gap-4 border border-black/5 bg-[#eee8e1] p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[12px] font-medium text-[#1d1d1b]">
            About Page Content
          </p>

          <p className="mt-1 text-[10px] text-black/40">
            Use each section’s Save button to update the existing About page.
          </p>
        </div>

        <a href="#about-hero" className="bg-[#1d1d1b] px-6 py-3 text-[11px] font-medium text-white">Back to Sections</a>
      </div>
    </div>
  );
}
