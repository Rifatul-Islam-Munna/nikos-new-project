import LegalPageEditor from "@/components/admin/pages/LegalPageEditor";
import { getLegalPage } from "@/lib/legal-page-data";
export default async function EditorPage() { const data = await getLegalPage("privacy-policy"); return <LegalPageEditor pageKey="privacy-policy" initialData={data} />; }
