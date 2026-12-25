import Link from "next/link";
import Image from "next/image";
import { Fragment } from "react";
import type { SiteSettingsData, NavigationItem } from "@/lib/site-settings-defaults";

export default function Footer({ settings, navigation }: { settings: SiteSettingsData; navigation: { footer: NavigationItem[]; legal: NavigationItem[] } }) {
  const siteInfo = { ...settings.fields, instagram: settings.fields.instagramUrl, facebook: settings.fields.facebookUrl };
  const secondary = settings.fields.textLogoSecondary.startsWith(settings.fields.photographerName + " ") ? settings.fields.textLogoSecondary.slice(settings.fields.photographerName.length + 1) : settings.fields.textLogoSecondary;
  const image = !settings.fields.textLogoEnabled ? settings.fields.footerLogoUrl || settings.fields.mainLogoUrl : "";

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#1c1c1b] text-[#eeeae5]">
      <div className="container-main py-[54px] lg:py-[64px]">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.25fr_0.9fr_0.8fr_0.9fr]">

          {/* BRAND */}
          <div>
            <Link href="/" className="inline-block">
              {image ? <Image src={image} alt={settings.fields.footerLogoUrl ? settings.logoAlts.footerLogoUrl : settings.logoAlts.mainLogoUrl} width={180} height={64} className="h-[64px] w-[180px] object-contain" /> : <>
              <div className="serif text-[31px] leading-[0.9] tracking-[-0.07em]">
                {settings.fields.textLogoPrimary}
              </div>

              <div className="mt-3 text-[10px] font-medium uppercase tracking-[0.18em]">
                {settings.fields.photographerName}
              </div>

              <div className="mt-1 text-[7px] uppercase tracking-[0.38em] text-white/50">
                {secondary}
              </div>
              </>}
            </Link>

            <p className="mt-5 max-w-[280px] font-[var(--font-serif)] text-[16px] italic leading-[1.45] text-white/70">
              {settings.fields.footerText.split("\n").map((line, index) => <Fragment key={index}>{index > 0 && <br />}{line}</Fragment>)}
            </p>
          </div>

          {/* CONTACT */}
          <div>
            <p className="mb-6 text-[8px] font-medium uppercase tracking-[0.3em] text-white/40">
              {settings.labels.contact}
            </p>

            <div className="space-y-4 text-[10px] leading-[1.8] text-white/70">
              <p className="max-w-[220px]">
                {siteInfo.address}
              </p>

              {siteInfo.emailHref && (<a
                href={siteInfo.emailHref}
                className="block transition-colors duration-300 hover:text-white"
              >
                {siteInfo.email}
              </a>)}

              {siteInfo.phoneHref && (<a
                href={siteInfo.phoneHref}
                className="block transition-colors duration-300 hover:text-white"
              >
                {siteInfo.phone}
              </a>)}
            </div>
          </div>

          {/* EXPLORE */}
          <div>
            <p className="mb-6 text-[8px] font-medium uppercase tracking-[0.3em] text-white/40">
              {settings.labels.explore}
            </p>

            <nav className="flex flex-col items-start gap-3">
              {navigation.footer.map(item => <Link key={item.href} href={item.href} className="text-[9px] uppercase tracking-[0.15em] text-white/70 transition hover:text-white">{item.label}</Link>)}
            </nav>
          </div>

          {/* SOCIAL */}
          <div>
            <p className="mb-6 text-[8px] font-medium uppercase tracking-[0.3em] text-white/40">
              {settings.labels.follow}
            </p>

            <div className="flex flex-col items-start gap-3">
              {siteInfo.instagram && (<a
                href={siteInfo.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[9px] uppercase tracking-[0.15em] text-white/70 transition hover:text-white"
              >
                {settings.labels.instagram}
              </a>)}

              {siteInfo.facebook && (<a
                href={siteInfo.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[9px] uppercase tracking-[0.15em] text-white/70 transition hover:text-white"
              >
                {settings.labels.facebook}
              </a>)}
            </div>
          </div>

        </div>

        {/* BOTTOM */}
        <div className="mt-12 flex flex-col gap-5 border-t border-white/10 pt-6 text-[7px] uppercase tracking-[0.18em] text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {settings.fields.copyrightText.replaceAll("{year}", String(currentYear))}
          </p>

          <div className="flex items-center gap-6">
            {navigation.legal.map(item => <Link key={item.href} href={item.href} className="transition hover:text-white">{item.label}</Link>)}
          </div>
        </div>
      </div>
    </footer>
  );
}