import { whatsappUrl, type WhatsAppSettings } from "@/lib/whatsapp";

export default function WhatsAppFloatingButton({ settings }: { settings: WhatsAppSettings }) {
  const href = whatsappUrl(settings);
  if (!href) return null;
  return <a data-whatsapp-button href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"
    className="fixed z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:bg-[#1da851] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1da851]"
    style={{ left: "max(1rem, env(safe-area-inset-left))", bottom: "max(1rem, env(safe-area-inset-bottom))" }}>
    <svg aria-hidden="true" viewBox="0 0 32 32" className="h-8 w-8" style={{ fill: "#fff" }}><path d="M16.04 3A12.85 12.85 0 0 0 3.2 15.84c0 2.26.59 4.47 1.72 6.42L3.1 28.9l6.8-1.78a12.87 12.87 0 0 0 6.14 1.56h.01A12.85 12.85 0 0 0 28.9 15.84 12.84 12.84 0 0 0 16.04 3Zm0 23.51c-1.93 0-3.83-.52-5.48-1.5l-.39-.23-4.04 1.06 1.08-3.94-.25-.4a10.64 10.64 0 0 1-1.63-5.66c0-5.9 4.81-10.71 10.72-10.71s10.72 4.81 10.72 10.71-4.81 10.67-10.73 10.67Zm5.88-8c-.32-.16-1.9-.94-2.19-1.05-.29-.11-.5-.16-.72.16-.21.32-.83 1.05-1.01 1.26-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.58-.95-.85-1.59-1.9-1.77-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.22.05-.4-.03-.56-.08-.16-.72-1.74-.99-2.38-.26-.63-.53-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.1-1.12 2.68s1.15 3.11 1.31 3.32c.16.22 2.27 3.47 5.5 4.87.77.33 1.37.53 1.84.68.77.24 1.47.21 2.02.13.62-.1 1.9-.78 2.17-1.53.27-.75.27-1.39.19-1.53-.08-.13-.29-.21-.61-.37Z" /></svg>
  </a>;
}

