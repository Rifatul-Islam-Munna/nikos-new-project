import type { Metadata } from "next";
import localFont from "next/font/local";
import { globalMetadata, globalStructuredData } from "@/lib/global-seo";
import "./globals.css";

const montserrat = localFont({
  src: [
    { path: "./fonts/montserrat-normal.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/montserrat-italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-montserrat",
  display: "swap",
  fallback: ["Arial", "Helvetica", "sans-serif"],
});

const cormorantGaramond = localFont({
  src: [
    { path: "./fonts/cormorant-garamond-normal.woff2", weight: "300 700", style: "normal" },
    { path: "./fonts/cormorant-garamond-italic.woff2", weight: "300 700", style: "italic" },
  ],
  variable: "--font-cormorant-garamond",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return globalMetadata();
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const schemas = await globalStructuredData();
  return (
    <html lang="en" className={`${montserrat.variable} ${cormorantGaramond.variable}`}>
      <body>
        {schemas.map((schema,index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}} />)}
        {children}
      </body>
    </html>
  );
}
