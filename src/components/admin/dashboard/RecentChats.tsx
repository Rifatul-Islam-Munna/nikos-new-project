import type { DashboardChat } from "@/lib/admin-dashboard";

export default function RecentChats({ chats }: { chats: DashboardChat[] }) {
  return (
    <div className="border border-black/5 bg-white">
      <div className="border-b border-black/5 p-5">
        <p className="text-[11px] uppercase tracking-[0.16em] text-black/40">
          Direct Chat
        </p>

        <h3 className="mt-1 text-[18px] font-medium text-[#1d1d1b]">
          Recent Conversations
        </h3>
      </div>

      <div>
        {!chats.length && <p className="px-5 py-4 text-[12px] text-black/55">No chat conversations yet.</p>}
        {chats.map((chat) => (
          <div
            key={chat.id}
            className="flex items-start justify-between gap-4 border-b border-black/5 px-5 py-4 last:border-b-0"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-[12px] font-medium text-[#1d1d1b]">
                  {chat.name}
                </p>

                {chat.unread > 0 && (
                  <span aria-label={chat.unread + " unread visitor messages"} className="flex h-5 min-w-5 items-center justify-center bg-[#1d1d1b] px-1 text-[9px] text-white">
                    {chat.unread}
                  </span>
                )}
              </div>

              <p className="mt-1 truncate text-[11px] text-black/45">
                {chat.status}
              </p>
            </div>

            <span className="shrink-0 text-[10px] text-black/30">
              {chat.date}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}