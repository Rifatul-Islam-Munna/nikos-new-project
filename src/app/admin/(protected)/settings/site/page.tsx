import SiteSettingsEditor from "@/components/admin/pages/SiteSettingsEditor";
import { getSiteSettings, getSitePages } from "@/lib/site-settings";
export default async function SiteSettingsPage() { const [data,pages] = await Promise.all([getSiteSettings(),getSitePages()]); return <SiteSettingsEditor initialData={data} initialPages={pages}/>; }
