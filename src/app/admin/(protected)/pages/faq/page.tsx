import FaqPageEditor from "@/components/admin/pages/FaqPageEditor";
import { getFaqPage } from "@/lib/faq-data";
export default async function FAQPageEditor() {
  const { data } = await getFaqPage();
  return <FaqPageEditor initialData={data} />;
}
