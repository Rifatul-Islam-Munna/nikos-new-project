import Link from "next/link";

export default function AnalyticsPage() {
  return (
    <div className="pb-20">
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">Management</p>
          <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">Visitors / Analytics</h1>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/55">
            Analytics tracking is not configured. Traffic reports are unavailable.
          </p>
        </div>
        <span className="w-fit border border-black/10 bg-white px-4 py-2.5 text-[11px]">Not configured</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {["Today Visitors", "Monthly Visitors", "Total Visitors", "Countries Reached"].map(label => (
          <div key={label} className="border border-black/5 bg-white p-5">
            <p className="text-[10px] uppercase tracking-[0.14em] text-black/55">{label}</p>
            <p className="mt-3 text-[26px] font-medium tracking-[-0.03em] text-[#1d1d1b]">N/A</p>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <ReportPanel title="Daily Visitors" message="No daily visitor data is being collected." tall />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <ReportPanel title="Monthly Growth" message="No monthly visitor data is available." tall />
        <ReportPanel title="Visitors by Country" message="Country data is not being collected." tall />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <ReportPanel title="Top Pages" message="Page views are not being collected." />
        <ReportPanel title="Traffic Sources" message="Traffic source and referrer data is not being collected." />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <ReportPanel title="Devices and Browsers" message="Device and browser data is not being collected." />
        <ReportPanel title="Engagement" message="Session and engagement reports are unavailable." />
        <ReportPanel title="Conversions" message="Conversion rates are unavailable without visitor data." />
      </div>

      <div className="mt-6 border border-black/5 bg-[#eee8e1] p-5">
        <h2 className="text-[11px] font-medium text-[#1d1d1b]">Analytics Data Source</h2>
        <p className="mt-2 max-w-4xl text-[11px] leading-5 text-black/65">
          The application does not record visitor sessions or analytics events. For inquiry and chat counts, see the{" "}
          <Link href="/admin" className="underline">admin dashboard</Link>.
        </p>
      </div>
    </div>
  );
}

function ReportPanel({ title, message, tall }: { title: string; message: string; tall?: boolean }) {
  return (
    <section className="border border-black/5 bg-white">
      <div className="border-b border-black/5 px-5 py-5">
        <h2 className="text-[18px] font-medium text-[#1d1d1b]">{title}</h2>
      </div>
      <p className={`flex items-center justify-center px-5 py-6 text-center text-[12px] text-black/55 ${tall ? "min-h-[220px]" : "min-h-[90px]"}`}>
        {message}
      </p>
    </section>
  );
}
