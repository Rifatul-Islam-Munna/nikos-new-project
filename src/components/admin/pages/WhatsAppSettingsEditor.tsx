"use client";

import { useEffect, useState } from "react";
import { loadWhatsAppSettings, saveWhatsAppSettings } from "@/app/admin/(protected)/settings/integrations/whatsapp-actions";
import { whatsappUrl, type WhatsAppSettings } from "@/lib/whatsapp";

export default function WhatsAppSettingsEditor() {
  const [data, setData] = useState<WhatsAppSettings | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { let active = true; loadWhatsAppSettings().then(value => { if (active) setData(value); }).catch(() => { if (active) setStatus("WhatsApp settings could not be loaded."); }); return () => { active = false; }; }, []);
  const href = data && whatsappUrl(data);
  return <section className="border border-black/5 bg-white">
    <div className="border-b border-black/5 px-5 py-5"><h2 className="text-[18px] font-medium">WhatsApp</h2><p className="mt-1 text-[11px] text-black/40">Click-to-chat button on all public pages, bottom-left. Direct Chat remains bottom-right.</p></div>
    <div className="space-y-5 p-5">
      {!data ? <p role="status" className="text-[12px]">{status || "Loading WhatsApp settings..."}</p> : <>
        <label className="flex items-center gap-3 text-[12px]"><input type="checkbox" checked={data.enabled} onChange={event => setData({ ...data, enabled: event.target.checked })} />WhatsApp Enabled</label>
        <label className="block text-[11px] font-medium">WhatsApp Number<input type="tel" value={data.number} onChange={event => setData({ ...data, number: event.target.value })} placeholder="International number including country code" maxLength={80} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        <label className="block text-[11px] font-medium">Default Message<textarea value={data.message} onChange={event => setData({ ...data, message: event.target.value })} maxLength={2000} rows={4} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" /></label>
        <label className="flex items-center gap-3 text-[12px]"><input type="checkbox" checked={data.floatingEnabled} onChange={event => setData({ ...data, floatingEnabled: event.target.checked })} />Floating Button Enabled</label>
        {href && <p className="break-all text-[11px] text-black/50">Link preview: {href}</p>}
        <button type="button" disabled={busy} onClick={async () => { setBusy(true); try { const result = await saveWhatsAppSettings(data); setStatus(result.message); } catch { setStatus("WhatsApp settings could not be saved."); } finally { setBusy(false); } }} className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white disabled:opacity-50">{busy ? "Saving..." : "Save WhatsApp Settings"}</button>
        {status && <p role="status" className="text-[12px]">{status}</p>}
      </>}
    </div>
  </section>;
}
