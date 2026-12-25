"use client";

import { useMemo, useRef, useState, useTransition } from "react";

type InquiryStatus = "New" | "In Progress" | "Replied" | "Archived";

export type Inquiry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  eventDate: string;
  location: string;
  eventType: string;
  message: string;
  submittedAt: string;
  status: InquiryStatus;
  adminNotes: string;
};

import { useRouter } from "next/navigation";
import { updateInquiry } from "@/app/admin/(protected)/inquiries/actions";
export default function InquiriesEditor({ initialInquiries }: { initialInquiries: Inquiry[] }) {
  const inquiries = initialInquiries;
  const router = useRouter();
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    return inquiries.filter((item) => {
      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      const q = search.trim().toLowerCase();

      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.eventType.toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [inquiries, statusFilter, search]);

  const save = (id: string, fields: { status?: string; adminNotes?: string }) => {
    setMessage(""); startTransition(async () => {
      try { const result = await updateInquiry(id, fields); setMessage(result.message); if (result.success) setSelectedInquiry(current => current?.id === id ? { ...current, ...(fields.status ? { status: fields.status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) as InquiryStatus } : {}), ...(fields.adminNotes !== undefined ? { adminNotes: fields.adminNotes } : {}) } : current); router.refresh(); }
      catch { setMessage("Could not save inquiry. Please try again."); }
    });
  };
  const updateStatus = (id: string, status: InquiryStatus) => save(id, { status: status.toUpperCase().replaceAll(" ", "_") });
  const deleteInquiry = (id: string) => save(id, { status: "ARCHIVED" });
  const counts = {
    total: inquiries.length,
    new: inquiries.filter((item) => item.status === "New").length,
    inProgress: inquiries.filter(
      (item) => item.status === "In Progress"
    ).length,
    replied: inquiries.filter((item) => item.status === "Replied").length,
  };

  return (
    <div className="pb-20">
      {/* HEADER */}
      <div className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
          Communication
        </p>

        <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
          Contact Inquiries
        </h1>

        <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
          Manage contact form submissions, event details and communication
          status.
        </p>
      </div>

      <p role="status" className="mb-4 text-[12px]">{message}</p>
      <fieldset disabled={pending}>
      {/* STATS */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Inquiries" value={String(counts.total)} />
        <StatCard label="New" value={String(counts.new)} />
        <StatCard
          label="In Progress"
          value={String(counts.inProgress)}
        />
        <StatCard label="Replied" value={String(counts.replied)} />
      </div>

      {/* FILTERS */}
      <div className="mb-5 border border-black/5 bg-white p-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_220px]">
          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Search
            </label>

            <input
              aria-label="Search inquiries" value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, phone, location..."
              className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
            />
          </div>

          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Status
            </label>

            <select
              aria-label="Status filter" value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
            >
              <option value="All">All Status</option>
              <option value="New">New</option>
              <option value="In Progress">In Progress</option>
              <option value="Replied">Replied</option>
              <option value="Archived">Archived</option>
            </select>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden border border-black/5 bg-white">
        <div className="hidden grid-cols-[1.2fr_1.1fr_1fr_1.1fr_150px_120px_130px] gap-4 border-b border-black/5 bg-[#f8f6f3] px-5 py-3 xl:grid">
          <Head>Client</Head>
          <Head>Event</Head>
          <Head>Location</Head>
          <Head>Contact</Head>
          <Head>Submitted</Head>
          <Head>Status</Head>
          <Head align="right">Action</Head>
        </div>

        {filtered.map((item) => (
          <div
            key={item.id}
            className="grid gap-4 border-b border-black/5 p-5 last:border-b-0 xl:grid-cols-[1.2fr_1.1fr_1fr_1.1fr_150px_120px_130px] xl:items-center"
          >
            <div>
              <p className="text-[12px] font-medium text-[#1d1d1b]">
                {item.name}
              </p>

              <p className="mt-1 text-[10px] text-black/35">
                {item.eventDate || "No event date"}
              </p>
            </div>

            <div>
              <p className="text-[11px] text-black/55">
                {item.eventType}
              </p>
            </div>

            <p className="text-[11px] text-black/50">
              {item.location}
            </p>

            <div>
              <p className="text-[10px] text-black/55">
                {item.email}
              </p>

              <p className="mt-1 text-[10px] text-black/35">
                {item.phone}
              </p>
            </div>

            <p className="text-[10px] leading-5 text-black/40">
              {item.submittedAt}
            </p>

            <StatusBadge status={item.status} />

            <div className="flex flex-wrap justify-start gap-2 xl:justify-end">
              <button
                type="button"
                onClick={() => setSelectedInquiry(item)}
                className="bg-[#1d1d1b] px-3 py-2 text-[10px] text-white"
              >
                View
              </button>

              <button
                type="button"
                onClick={() => deleteInquiry(item.id)}
                className="border border-red-200 bg-white px-3 py-2 text-[10px] text-red-600"
              >
                Archive
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="p-10 text-center">
            <p className="text-[12px] font-medium text-[#1d1d1b]">
              No inquiries found
            </p>

            <p className="mt-2 text-[10px] text-black/35">
              Try changing your filters.
            </p>
          </div>
        )}
      </div>

      {/* INFO */}
      <div className="mt-5 border border-black/5 bg-[#eee8e1] p-5">
        <p className="text-[11px] font-medium text-[#1d1d1b]">
          Contact Form Integration
        </p>

        <p className="mt-2 max-w-3xl text-[11px] leading-5 text-black/45">
          Public Contact form submissions are stored in PostgreSQL with New status. Archive retains inquiry data.
        </p>
      </div>

      </fieldset>
      {/* DETAIL MODAL */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div role="dialog" aria-modal="true" aria-label="Inquiry details" className="max-h-[92vh] w-full max-w-4xl overflow-y-auto bg-[#f3f0ec]">
            {/* MODAL HEADER */}
            <div className="flex flex-col justify-between gap-4 border-b border-black/5 bg-white px-5 py-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-[10px] uppercase tracking-[0.15em] text-black/35">
                  Inquiry #{selectedInquiry.id}
                </p>

                <h2 className="mt-1 text-[20px] font-medium text-[#1d1d1b]">
                  {selectedInquiry.name}
                </h2>

                <p className="mt-1 text-[10px] text-black/35">
                  Submitted {selectedInquiry.submittedAt}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="flex h-9 w-9 items-center justify-center border border-black/10 bg-white text-[16px]"
              >
                ×
              </button>
            </div>

            <p role="status" className="px-5 pt-3 text-[12px]">{message}</p>
            <fieldset disabled={pending} className="grid gap-6 p-5 lg:grid-cols-[1fr_290px]">
              {/* MAIN */}
              <div className="space-y-5">
                <section className="border border-black/5 bg-white p-5">
                  <p className="text-[10px] uppercase tracking-[0.15em] text-black/35">
                    Message
                  </p>

                  <p className="mt-4 whitespace-pre-wrap text-[12px] leading-7 text-black/65">
                    {selectedInquiry.message}
                  </p>
                </section>

                <section className="border border-black/5 bg-white">
                  <div className="border-b border-black/5 px-5 py-4">
                    <h3 className="text-[14px] font-medium">
                      Event Information
                    </h3>
                  </div>

                  <div className="grid gap-5 p-5 sm:grid-cols-2">
                    <Detail
                      label="Event Type"
                      value={selectedInquiry.eventType}
                    />

                    <Detail
                      label="Event Date"
                      value={selectedInquiry.eventDate}
                    />

                    <Detail
                      label="Location"
                      value={selectedInquiry.location}
                    />
                  </div>
                </section>

                <section className="border border-black/5 bg-white">
                  <div className="border-b border-black/5 px-5 py-4">
                    <h3 className="text-[14px] font-medium">
                      Admin Notes
                    </h3>
                  </div>

                  <div className="p-5">
                    <textarea
                      ref={notesRef} defaultValue={selectedInquiry.adminNotes} aria-label="Admin notes"
                      rows={6}
                      placeholder="Add private notes about this inquiry..."
                      className="w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] leading-6 outline-none focus:border-black/30"
                    />

                    <div className="mt-3 flex justify-end">
                      <button
                        type="button" onClick={() => save(selectedInquiry.id, { adminNotes: notesRef.current?.value ?? "" })}
                        className="bg-[#1d1d1b] px-4 py-2.5 text-[10px] text-white"
                      >
                        Save Notes
                      </button>
                    </div>
                  </div>
                </section>
              </div>

              {/* SIDEBAR */}
              <aside className="space-y-5">
                <section className="border border-black/5 bg-white p-5">
                  <p className="text-[10px] uppercase tracking-[0.15em] text-black/35">
                    Status
                  </p>

                  <div className="mt-4">
                    <select
                      aria-label="Inquiry status" value={selectedInquiry.status}
                      onChange={(event) =>
                        updateStatus(
                          selectedInquiry.id,
                          event.target.value as InquiryStatus
                        )
                      }
                      className="w-full border border-black/10 bg-white px-4 py-3 text-[11px] outline-none"
                    >
                      <option value="New">New</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Replied">Replied</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>

                  <div className="mt-4">
                    <StatusBadge status={selectedInquiry.status} />
                  </div>
                </section>

                <section className="border border-black/5 bg-white p-5">
                  <p className="text-[10px] uppercase tracking-[0.15em] text-black/35">
                    Contact Details
                  </p>

                  <div className="mt-4 space-y-4">
                    <Detail
                      label="Name"
                      value={selectedInquiry.name}
                    />

                    <Detail
                      label="Email"
                      value={selectedInquiry.email}
                    />

                    <Detail
                      label="Phone"
                      value={selectedInquiry.phone}
                    />
                  </div>

                  <div className="mt-5 space-y-2">
                    <a
                      href={`mailto:${selectedInquiry.email}`}
                      className="block bg-[#1d1d1b] px-4 py-3 text-center text-[10px] text-white"
                    >
                      Reply By Email
                    </a>

                    <a
                      href={`tel:${selectedInquiry.phone}`}
                      className="block border border-black/10 bg-white px-4 py-3 text-center text-[10px]"
                    >
                      Call Client
                    </a>
                  </div>
                </section>

                <section className="border border-black/5 bg-white p-5">
                  <p className="text-[10px] uppercase tracking-[0.15em] text-black/35">
                    Inquiry Actions
                  </p>

                  <div className="mt-4 space-y-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateStatus(
                          selectedInquiry.id,
                          "In Progress"
                        )
                      }
                      className="w-full border border-black/10 bg-white px-4 py-3 text-[10px]"
                    >
                      Mark In Progress
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updateStatus(
                          selectedInquiry.id,
                          "Replied"
                        )
                      }
                      className="w-full border border-black/10 bg-white px-4 py-3 text-[10px]"
                    >
                      Mark Replied
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updateStatus(
                          selectedInquiry.id,
                          "Archived"
                        )
                      }
                      className="w-full border border-black/10 bg-white px-4 py-3 text-[10px]"
                    >
                      Archive
                    </button>
                  </div>
                </section>
              </aside>
            </fieldset>
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-[9px] uppercase tracking-[0.12em] text-black/30">
        {label}
      </p>

      <p className="mt-1 break-words text-[11px] leading-5 text-[#1d1d1b]">
        {value || "—"}
      </p>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: InquiryStatus;
}) {
  const styles: Record<InquiryStatus, string> = {
    New: "bg-[#1d1d1b] text-white",
    "In Progress": "bg-[#eee8e1] text-[#1d1d1b]",
    Replied: "bg-[#e8eee9] text-[#36543d]",
    Archived: "bg-[#f2f2f2] text-black/40",
  };

  return (
    <span
      className={`inline-flex w-fit px-2.5 py-1.5 text-[9px] ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="border border-black/5 bg-white p-5">
      <p className="text-[10px] uppercase tracking-[0.14em] text-black/35">
        {label}
      </p>

      <p className="mt-3 text-[26px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
        {value}
      </p>
    </div>
  );
}

function Head({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <div
      className={`text-[10px] font-medium uppercase tracking-[0.14em] text-black/35 ${
        align === "right" ? "text-right" : ""
      }`}
    >
      {children}
    </div>
  );
}
