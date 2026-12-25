import type { ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import LegalPageContent from "@/components/shared/LegalPageContent";
import { getLegalPage, legalMetadata } from "@/lib/legal-page-data";
export async function generateMetadata(_: unknown, parent: ResolvingMetadata) { return legalMetadata("terms", parent); }
export default async function TermsPage() {
 const data = await getLegalPage("terms");
 if (!data.published) notFound();
 return <LegalPageContent pageKey="terms" data={data} />;
}
