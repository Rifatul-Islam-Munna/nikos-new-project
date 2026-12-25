import prisma from "@/lib/prisma";
import InquiriesEditor, { type Inquiry } from "@/components/admin/pages/InquiriesEditor";
export default async function InquiriesPage() {
  const items = await prisma.inquiry.findMany({ orderBy: [{ submittedAt: "desc" }, { id: "desc" }] });
  return <InquiriesEditor initialInquiries={items.map(item => ({ id: item.id, name: item.name, email: item.email, phone: item.phone ?? "", eventDate: item.eventDate?.toISOString().slice(0, 10) ?? "", location: item.location ?? "", eventType: item.eventType ?? "", message: item.message, adminNotes: item.adminNotes ?? "", submittedAt: new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Dhaka", month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(item.submittedAt), status: item.status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) as Inquiry["status"] }))} />;
}
