type StatCardProps = {
  title: string;
  value: string;
  subtitle?: string;
  trend?: string;
};

export default function StatCard({
  title,
  value,
  subtitle,
  trend,
}: StatCardProps) {
  return (
    <div className="border border-black/5 bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-black/40">
            {title}
          </p>

          <h3 className="mt-3 text-[30px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            {value}
          </h3>

          {subtitle && (
            <p className="mt-2 text-[11px] text-black/40">{subtitle}</p>
          )}
        </div>

        {trend && (
          <span className="border border-black/5 bg-[#f3f0ec] px-2 py-1 text-[10px] font-medium text-black/55">
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}