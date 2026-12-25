import { pageMetadata } from "@/lib/global-seo";
import type { Metadata, ResolvingMetadata } from "next";
import ContactForm from "@/components/contact/ContactForm";
import LetsTalkCTA from "@/components/shared/LetsTalkCTA";
import { getContactPage } from "@/lib/contact-data";
import { notFound } from "next/navigation";

export async function generateMetadata(_: unknown, parent: ResolvingMetadata): Promise<Metadata> {
  return pageMetadata("contact", "/contact", parent);
}
export default async function ContactPage() {
  const { data, site: siteInfo } = await getContactPage();
  if (!data.published) notFound();
  return (
    <main className="bg-[var(--background)]">

      {/* INTRO */}
      {data.heroEnabled && <section className="pb-[40px] pt-[52px] text-center lg:pb-[48px] lg:pt-[62px]">
        <div className="container-main">
          <p className="mb-3 text-[8px] font-medium uppercase tracking-[0.3em] text-[var(--accent)]">
            {data.hero.eyebrow}
          </p>

          <h1 className="font-[var(--font-serif)] text-[clamp(52px,5vw,82px)] font-normal leading-[0.95] tracking-[-0.03em]">
            {data.hero.heading}
            <br />
            {data.hero.accentHeading}
          </h1>

          <div className="mx-auto mt-5 h-px w-9 bg-[var(--accent)]" />

          <p className="mx-auto mt-5 max-w-[620px] font-[var(--font-serif)] text-[16px] leading-[1.65] text-[var(--text-muted)]">
            {data.hero.description}
          </p>
        </div>
      </section>}

      {/* CONTACT CONTENT */}
      <section className="pb-[64px]">
        <div className="container-main">
          <div className="grid gap-12 border-t border-[var(--border)] pt-[42px] lg:grid-cols-[0.65fr_1.35fr] lg:gap-16">

            {/* CONTACT INFO */}
            {data.infoEnabled && <aside>
              <p className="text-[8px] font-medium uppercase tracking-[0.28em] text-[var(--accent)]">
                {data.info.eyebrow}
              </p>

              <h2 className="mt-4 font-[var(--font-serif)] text-[38px] font-normal leading-[1.05]">
                {data.info.heading}
                <br />
                {data.info.accentHeading}
              </h2>

              <div className="mt-8 space-y-7">

                {/* ADDRESS */}
                <div>
                  <p className="text-[7px] font-medium uppercase tracking-[0.25em] text-[var(--text-muted)]">
                    {data.info.addressLabel}
                  </p>

                  <p className="mt-2 max-w-[250px] font-[var(--font-serif)] text-[17px] leading-[1.5]">
                    {siteInfo.address}
                  </p>
                </div>

                {/* EMAIL */}
                <div>
                  <p className="text-[7px] font-medium uppercase tracking-[0.25em] text-[var(--text-muted)]">
                    {data.info.emailLabel}
                  </p>

                  <a
                    href={siteInfo.emailHref}
                    className="mt-2 block font-[var(--font-serif)] text-[17px] transition-opacity hover:opacity-55"
                  >
                    {siteInfo.email}
                  </a>
                </div>

                {/* PHONE */}
                <div>
                  <p className="text-[7px] font-medium uppercase tracking-[0.25em] text-[var(--text-muted)]">
                    {data.info.phoneLabel}
                  </p>

                  <a
                    href={siteInfo.phoneHref}
                    className="mt-2 block font-[var(--font-serif)] text-[17px] transition-opacity hover:opacity-55"
                  >
                    {siteInfo.phone}
                  </a>
                </div>

              </div>

              {/* SOCIAL */}
              <div className="mt-10 border-t border-[var(--border)] pt-6">
                <p className="mb-4 text-[7px] font-medium uppercase tracking-[0.25em] text-[var(--text-muted)]">
                  {data.info.socialLabel}
                </p>

                <div className="flex flex-wrap gap-6">
                  <a
                    href={siteInfo.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[8px] font-medium uppercase tracking-[0.2em] transition-opacity hover:opacity-55"
                  >
                    {data.info.instagramLabel}
                  </a>

                  <a
                    href={siteInfo.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[8px] font-medium uppercase tracking-[0.2em] transition-opacity hover:opacity-55"
                  >
                    {data.info.facebookLabel}
                  </a>
                </div>
              </div>
            </aside>}

            {/* FORM */}
            {data.formEnabled && <div className="bg-[var(--surface)] px-7 py-8 sm:px-10 sm:py-10 lg:px-12">
              <p className="mb-8 text-[8px] font-medium uppercase tracking-[0.28em] text-[var(--accent)]">
                {data.form.heading}
              </p>

              <ContactForm content={data.form} behaviour={data.behaviour} eventTypes={data.eventTypes} />
            </div>}

          </div>
        </div>
      </section>

      {data.ctaEnabled && <LetsTalkCTA content={data.cta} />}
    </main>
  );
}