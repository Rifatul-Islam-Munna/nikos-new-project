import type { ReactNode } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import DirectChatWidget from "@/components/shared/DirectChatWidget";
import WhatsAppFloatingButton from "@/components/shared/WhatsAppFloatingButton";
import { getWhatsAppSettings } from "@/lib/whatsapp-data";
import { getSiteSettings, getSitePages, siteNavigation } from "@/lib/site-settings";

export default async function WebsiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [settings, pages, whatsapp] = await Promise.all([getSiteSettings(), getSitePages(), getWhatsAppSettings()]);
  const navigation = siteNavigation(pages);
  return (
    <>
      <Header settings={settings} navigation={navigation} />

      {children}

      <Footer settings={settings} navigation={navigation} />
      <DirectChatWidget />
      <WhatsAppFloatingButton settings={whatsapp} />
    </>
  );
}
