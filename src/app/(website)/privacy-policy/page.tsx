import type { ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import LegalPageContent from "@/components/shared/LegalPageContent";
import { getLegalPage, legalMetadata } from "@/lib/legal-page-data";
export async function generateMetadata(_: unknown, parent: ResolvingMetadata) { return legalMetadata("privacy-policy", parent); }
export default async function PrivacyPolicyPage() {
 const data = await getLegalPage("privacy-policy");
 if (!data.published) notFound();
 return <LegalPageContent pageKey="privacy-policy" data={data} />;
}
