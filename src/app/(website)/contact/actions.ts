"use server";
import prisma from "@/lib/prisma";
import { getContactPage } from "@/lib/contact-data";
import { revalidatePath } from "next/cache";
import { notifyContactInquiry } from "@/lib/email";
import { headers } from "next/headers";
import { contactLimiter, rateKey, trustedClientIp } from "@/lib/rate-limit";
export async function submitContact(form: FormData) {
  const invalid = { success: false, message: "Please check your name, email, message and event details." };
  if (!(form instanceof FormData)) return invalid;
  const limits: Record<string, number> = { name: 160, email: 254, phone: 60, eventDate: 10, location: 300, eventType: 100, message: 10000, website: 300 };
  const fields: Record<string, string> = {};
  for (const [key, limit] of Object.entries(limits)) {
    const values = form.getAll(key);
    if (values.length > 1 || values.some(value => typeof value !== "string" || value.length > limit)) return invalid;
    fields[key] = String(values[0] ?? "").trim();
    if (fields[key].length > limit || fields[key].includes("\0")) return invalid;
  }
  if (fields.website) return { success: false, message: "Please try again or contact us directly." };
  if (!fields.name || !fields.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email) || /[\r\n]/.test(fields.email)) return invalid;
  let eventDate: Date | null = null;
  if (fields.eventDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.eventDate)) return invalid;
    eventDate = new Date(`${fields.eventDate}T00:00:00.000Z`);
    if (!Number.isFinite(eventDate.getTime()) || eventDate.toISOString().slice(0, 10) !== fields.eventDate) return invalid;
  }
  let failureMessage = "Your inquiry could not be sent. Please try again or contact us directly by email.";
  try {
    const ip = trustedClientIp(await headers());
    const windowMs = 15 * 60_000;
    if (!contactLimiter.take([
      { key: ip ? rateKey("contact-ip", ip) : rateKey("contact-email", fields.email.toLowerCase()), limit: 5, windowMs, cooldownMs: 25_000 },
      ...(!ip ? [{ key: rateKey("contact-no-ip"), limit: 60, windowMs }] : []),
    ])) return { success: false, message: "Too many submissions. Please try again later." };
    const { data } = await getContactPage();
    failureMessage = data.behaviour.errorMessage;
    if (!data.published || !data.formEnabled) return { success: false, message: "The inquiry form is currently unavailable." };
    if (fields.eventType && !data.eventTypes.includes(fields.eventType)) return invalid;
    const inquiry = await prisma.inquiry.create({ data: { name: fields.name, email: fields.email, phone: fields.phone || null, eventDate, location: fields.location || null, eventType: fields.eventType || null, message: fields.message, status: "NEW" } });
    try {
      const notification = await notifyContactInquiry(inquiry);
      if (!notification.success && !notification.skipped) console.warn("Contact inquiry saved; notification delivery failed.");
    } catch { console.warn("Contact inquiry saved; notification delivery failed."); }
    revalidatePath("/admin/inquiries");
    return { success: true, message: data.behaviour.successMessage };
  } catch {
    console.error("Contact inquiry submission failed.");
    return { success: false, message: failureMessage };
  }
}
