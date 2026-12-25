import EmailSettingsEditor from "@/components/admin/pages/EmailSettingsEditor";
import { getEmailEditorData } from "@/lib/email";
export default async function EmailSettingsPage(){return <EmailSettingsEditor initial={await getEmailEditorData()} />;}
