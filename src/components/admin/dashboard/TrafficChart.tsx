export default function TrafficChart() {
  return (
    <div className="border border-black/5 bg-white p-5">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-black/40">
            Analytics
          </p>

          <h3 className="mt-1 text-[18px] font-medium text-[#1d1d1b]">
            Weekly Traffic
          </h3>
        </div>

        <span className="text-[11px] text-black/40">Not configured</span>
      </div>

      <div className="flex h-[220px] items-center justify-center text-[12px] text-black/55">
        No traffic data is being collected.
      </div>
    </div>
  );
}