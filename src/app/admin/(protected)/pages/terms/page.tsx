import LegalPageEditor from "@/components/admin/pages/LegalPageEditor";
import { getLegalPage } from "@/lib/legal-page-data";
export default async function EditorPage() { const data = await getLegalPage("terms"); return <LegalPageEditor pageKey="terms" initialData={data} />; }
