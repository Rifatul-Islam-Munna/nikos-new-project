import GlobalSeoEditor from "@/components/admin/pages/GlobalSeoEditor";
import { getGlobalSeo } from "@/lib/global-seo";
export default async function SeoSettingsPage() { return <GlobalSeoEditor initial={await getGlobalSeo()} />; }
