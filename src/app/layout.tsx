import type { Metadata } from "next";
import { globalMetadata, globalStructuredData } from "@/lib/global-seo";
import "./globals.css";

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
    <html lang="en">
      <body>
        {schemas.map((schema,index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}} />)}
        {children}
      </body>
    </html>
  );
}
