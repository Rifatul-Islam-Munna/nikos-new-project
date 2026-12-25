export type WhatsAppSettings = {
  enabled: boolean;
  number: string;
  message: string;
  floatingEnabled: boolean;
};
export function whatsappNumber(value: string) {
  if (!/^[+\d\s().-]*$/.test(value)) return "";
  const digits = value.replace(/\D/g, "");
  return /^[1-9]\d{6,14}$/.test(digits) ? digits : "";
}
export function whatsappUrl(settings: WhatsAppSettings) {
  const number = whatsappNumber(settings.number);
  if (!settings.enabled || !settings.floatingEnabled || !number) return null;
  const message = settings.message.trim();
  return `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
