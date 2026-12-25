import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { getAdminDashboard } from "@/lib/admin-dashboard";
import StatCard from "@/components/admin/dashboard/StatCard";
import TrafficChart from "@/components/admin/dashboard/TrafficChart";
import CountryVisitors from "@/components/admin/dashboard/CountryVisitors";
import RecentContacts from "@/components/admin/dashboard/RecentContacts";
import RecentChats from "@/components/admin/dashboard/RecentChats";
import QuickActions from "@/components/admin/dashboard/QuickActions";

export default async function AdminDashboardPage() {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const dashboard = await getAdminDashboard();
  return (
    <div>
      <div className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
          Dashboard
        </p>

        <div className="mt-2 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
              Welcome back
            </h1>

            <p className="mt-2 text-[13px] text-black/45">
              Overview of inquiries and direct chat. Visitor analytics is not configured.
            </p>
          </div>

          <div className="text-[11px] text-black/35">
            Nikos Arvanitidis Photography
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Today Visitors" value="N/A" subtitle="Not configured" />
        <StatCard title="Monthly Visitors" value="N/A" subtitle="Not configured" />
        <StatCard title="Total Inquiries" value={String(dashboard.totalInquiries)} subtitle="All statuses" />
        <StatCard title="Direct Chat" value={String(dashboard.totalConversations)} subtitle={dashboard.openConversations + " open conversations"} />
        <StatCard title="Total Visitors" value="N/A" subtitle="Not configured" />
        <StatCard title="Countries Reached" value="N/A" subtitle="Not configured" />
        <StatCard title="Open Inquiries" value={String(dashboard.newInquiries + dashboard.inProgressInquiries)} subtitle={dashboard.newInquiries + " new · " + dashboard.inProgressInquiries + " in progress"} />
        <StatCard title="Unread Chat Messages" value={String(dashboard.unreadMessages)} subtitle="Unread visitor messages" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <TrafficChart />
        <CountryVisitors />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <RecentContacts contacts={dashboard.recentInquiries} />
        <QuickActions />
      </div>

      <div className="mt-6">
        <RecentChats chats={dashboard.recentChats} />
      </div>
    </div>
  );
}