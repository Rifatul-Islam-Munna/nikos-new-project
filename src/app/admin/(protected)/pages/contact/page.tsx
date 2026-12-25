import ContactPageEditor from "@/components/admin/pages/ContactPageEditor";
import { getContactPage } from "@/lib/contact-data";
export default async function ContactEditorPage() { const { data } = await getContactPage(); return <ContactPageEditor initialData={data} />; }
