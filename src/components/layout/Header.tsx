"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import type { SiteSettingsData, NavigationItem } from "@/lib/site-settings-defaults";

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle
        cx="17.5"
        cy="6.5"
        r="0.9"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M13.7 22v-9h3l.45-3.5H13.7V7.25c0-1.01.28-1.7 1.74-1.7H17.3V2.42c-.32-.04-1.43-.14-2.72-.14-2.69 0-4.53 1.64-4.53 4.66V9.5H7v3.5h3.05v9h3.65Z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="0.8" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="25"
      height="25"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 8h16" />
      <path d="M4 16h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 5L19 19" />
      <path d="M19 5L5 19" />
    </svg>
  );
}

export default function Header({ settings, navigation }: { settings: SiteSettingsData; navigation: { left: NavigationItem[]; right: NavigationItem[] } }) {
  const siteInfo = { ...settings.fields, instagram: settings.fields.instagramUrl, facebook: settings.fields.facebookUrl };
  const leftNavigation = navigation.left, rightNavigation = navigation.right;
  const secondary = settings.fields.textLogoSecondary.startsWith(settings.fields.photographerName + " ") ? settings.fields.textLogoSecondary.slice(settings.fields.photographerName.length + 1) : settings.fields.textLogoSecondary;
  const headerLogo = (home: boolean) => settings.fields.textLogoEnabled ? "" : home ? settings.fields.lightLogoUrl || settings.fields.mainLogoUrl : settings.fields.darkLogoUrl || settings.fields.mainLogoUrl;
  const logoAlt = (url: string) => settings.logoAlts[(Object.keys(settings.logoAlts) as (keyof typeof settings.logoAlts)[]).find(key => settings.fields[key] === url) ?? "mainLogoUrl"];

  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isHome = pathname === "/";

  const allMobileNavigation = [
    ...leftNavigation,
    ...rightNavigation,
  ];

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      {/* HEADER */}
      <header
        className={
          isHome
            ? "absolute left-0 top-0 z-50 w-full bg-transparent text-white"
            : "relative z-50 border-b border-black/[0.06] bg-[var(--background)] text-[var(--text)]"
        }
      >
        <div className="mx-auto flex h-[82px] w-[calc(100%-36px)] max-w-[1480px] items-center sm:w-[calc(100%-56px)] lg:w-[calc(100%-72px)]">

          {/* LEFT NAVIGATION */}
          <nav className="hidden items-center gap-[30px] lg:flex">
            {leftNavigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-[9px] font-medium uppercase tracking-[0.19em] transition-opacity duration-300 hover:opacity-55"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* CENTER LOGO */}
          <Link
            href="/"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center"
          >
            {headerLogo(isHome) ? <Image src={headerLogo(isHome)} alt={logoAlt(headerLogo(isHome))} width={180} height={50} className="h-[50px] w-[180px] object-contain" /> : <>
            <div className="serif text-[26px] leading-[0.85] tracking-[-0.08em]">
              {settings.fields.textLogoPrimary}
            </div>

            <div className="mt-[5px] whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.16em]">
              {settings.fields.photographerName}
            </div>

            <div className="mt-[1px] text-[7px] uppercase tracking-[0.38em] opacity-65">
              {secondary}
            </div>
            </>}
          </Link>

          {/* RIGHT NAVIGATION */}
          <div className="ml-auto hidden items-center gap-[25px] lg:flex">
            <nav className="flex items-center gap-[25px]">
              {rightNavigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-[9px] font-medium uppercase tracking-[0.19em] transition-opacity duration-300 hover:opacity-55"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* SOCIAL */}
            <div className="flex items-center gap-[14px]">
              {siteInfo.instagram && (<a
                href={siteInfo.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={settings.labels.instagram}
                className="transition-opacity duration-300 hover:opacity-55"
              >
                <InstagramIcon />
              </a>)}

              {siteInfo.facebook && (<a
                href={siteInfo.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={settings.labels.facebook}
                className="transition-opacity duration-300 hover:opacity-55"
              >
                <FacebookIcon />
              </a>)}

              {siteInfo.emailHref && (<a
                href={siteInfo.emailHref}
                aria-label={`Email ${siteInfo.email}`}
                className="transition-opacity duration-300 hover:opacity-55"
              >
                <MailIcon />
              </a>)}
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE MENU BUTTON */}
      <button
        type="button"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        aria-controls="site-mobile-menu"
        onClick={() => setMenuOpen((prev) => !prev)}
        className={`fixed right-[18px] top-[18px] z-[999] flex h-[44px] w-[44px] items-center justify-center rounded-full transition-all duration-300 lg:hidden ${
          menuOpen
            ? "bg-[#1c1c1b] text-white shadow-lg"
            : isHome
            ? "bg-black/20 text-white backdrop-blur-md"
            : "bg-black/[0.06] text-[var(--text)] backdrop-blur-sm"
        }`}
      >
        {menuOpen ? <CloseIcon /> : <MenuIcon />}
      </button>

      {/* MOBILE MENU OVERLAY */}
      <div id="site-mobile-menu" aria-hidden={!menuOpen}
        className={`fixed inset-0 z-[100] bg-[var(--background)] transition-all duration-500 lg:hidden ${
          menuOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-4 opacity-0"
        }`}
      >
        {/* MOBILE LOGO */}
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="absolute left-1/2 top-[20px] z-[110] -translate-x-1/2 text-center"
        >
          {!settings.fields.textLogoEnabled && (settings.fields.mobileLogoUrl || settings.fields.darkLogoUrl || settings.fields.mainLogoUrl) ? <Image src={settings.fields.mobileLogoUrl || settings.fields.darkLogoUrl || settings.fields.mainLogoUrl} alt={logoAlt(settings.fields.mobileLogoUrl || settings.fields.darkLogoUrl || settings.fields.mainLogoUrl)} width={180} height={50} className="h-[50px] w-[180px] object-contain" /> : <>
          <div className="serif text-[27px] leading-[0.85] tracking-[-0.08em]">
            {settings.fields.textLogoPrimary}
          </div>

          <div className="mt-[5px] whitespace-nowrap text-[9px] font-medium uppercase tracking-[0.15em]">
            {settings.fields.photographerName}
          </div>

          <div className="mt-[1px] text-[6px] uppercase tracking-[0.34em] opacity-55">
            {secondary}
          </div>
          </>}
        </Link>

        {/* MENU CONTENT */}
        <div className="flex h-full flex-col overflow-y-auto px-[28px] pb-10 pt-[112px]">

          {/* NAVIGATION */}
          <nav className="flex flex-col">
            {allMobileNavigation.map((item, index) => (
              <Link
                key={`${item.href}-${index}`}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-[var(--border)] py-4 font-[var(--font-serif)] text-[31px] font-normal leading-none transition-opacity duration-300 hover:opacity-55"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* CONTACT */}
          <div className="mt-9">
            <p className="text-[7px] font-medium uppercase tracking-[0.28em] text-[var(--accent)]">
              {settings.labels.contact}
            </p>

            <div className="mt-4 space-y-2">
              {siteInfo.emailHref && (<a
                href={siteInfo.emailHref}
                className="block font-[var(--font-serif)] text-[17px] transition-opacity duration-300 hover:opacity-55"
              >
                {siteInfo.email}
              </a>)}

              {siteInfo.phoneHref && (<a
                href={siteInfo.phoneHref}
                className="block font-[var(--font-serif)] text-[17px] transition-opacity duration-300 hover:opacity-55"
              >
                {siteInfo.phone}
              </a>)}

              <p className="font-[var(--font-serif)] text-[17px] text-[var(--text-muted)]">
                {siteInfo.address}
              </p>
            </div>
          </div>

          {/* SOCIAL */}
          <div className="mt-auto flex flex-wrap items-center gap-6 pt-10">
            {siteInfo.instagram && (<a
              href={siteInfo.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-[8px] font-medium uppercase tracking-[0.2em]"
            >
              <InstagramIcon />
              {settings.labels.instagram}
            </a>)}

            {siteInfo.facebook && (<a
              href={siteInfo.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-[8px] font-medium uppercase tracking-[0.2em]"
            >
              <FacebookIcon />
              {settings.labels.facebook}
            </a>)}

            {siteInfo.emailHref && (<a
              href={siteInfo.emailHref}
              className="flex items-center gap-2 text-[8px] font-medium uppercase tracking-[0.2em]"
            >
              <MailIcon />
              {settings.labels.email}
            </a>)}
          </div>
        </div>
      </div>
    </>
  );
}