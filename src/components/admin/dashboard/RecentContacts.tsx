import type { DashboardInquiry } from "@/lib/admin-dashboard";

export default function RecentContacts({ contacts }: { contacts: DashboardInquiry[] }) {
  return (
    <div className="border border-black/5 bg-white">
      <div className="border-b border-black/5 p-5">
        <p className="text-[11px] uppercase tracking-[0.16em] text-black/40">
          Communication
        </p>

        <h3 className="mt-1 text-[18px] font-medium text-[#1d1d1b]">
          Recent Inquiries
        </h3>
      </div>

      <div>
        {!contacts.length && <p className="px-5 py-4 text-[12px] text-black/55">No inquiries yet.</p>}
        {contacts.map((contact) => (
          <div
            key={contact.id}
            className="grid gap-3 border-b border-black/5 px-5 py-4 last:border-b-0 sm:grid-cols-[1.4fr_1fr_auto]"
          >
            <div>
              <p className="text-[12px] font-medium text-[#1d1d1b]">
                {contact.name}
              </p>

              <p className="mt-1 text-[11px] text-black/40">
                {contact.email}
              </p>
            </div>

            <div>
              <p className="text-[11px] text-black/60">{contact.eventType}</p>
              <p className="mt-1 text-[10px] text-black/35">{contact.date}</p>
            </div>

            <div>
              <span className="inline-flex border border-black/5 bg-[#f3f0ec] px-2 py-1 text-[10px] text-black/55">
                {contact.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}