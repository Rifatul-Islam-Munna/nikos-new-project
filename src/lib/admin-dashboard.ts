import "server-only";
import prisma from "@/lib/prisma";

const unreadVisitor = { sender: "VISITOR" as const, isRead: false };
const date = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short",
});

// Called by the /admin server page after checking the admin session.
export async function getAdminDashboard() {
  const [inquiries, conversations, unreadMessages, recentInquiries, recentChats] = await Promise.all([
    prisma.inquiry.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.chatConversation.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.chatMessage.count({ where: unreadVisitor }),
    prisma.inquiry.findMany({
      orderBy: [{ submittedAt: "desc" }, { id: "desc" }], take: 5,
      select: { id: true, name: true, email: true, eventType: true, submittedAt: true, status: true },
    }),
    prisma.chatConversation.findMany({
      orderBy: [{ lastMessageAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }, { id: "desc" }], take: 5,
      select: {
        id: true, visitorName: true, status: true, lastMessageAt: true, createdAt: true,
        _count: { select: { messages: { where: unreadVisitor } } },
      },
    }),
  ]);
  return {
    totalInquiries: inquiries.reduce((total, row) => total + row._count._all, 0),
    newInquiries: inquiries.find(row => row.status === "NEW")?._count._all ?? 0,
    inProgressInquiries: inquiries.find(row => row.status === "IN_PROGRESS")?._count._all ?? 0,
    totalConversations: conversations.reduce((total, row) => total + row._count._all, 0),
    openConversations: conversations.find(row => row.status === "OPEN")?._count._all ?? 0,
    unreadMessages,
    recentInquiries: recentInquiries.map(row => ({
      id: row.id, name: row.name, email: row.email, eventType: row.eventType,
      date: date.format(row.submittedAt),
      status: { NEW: "New", IN_PROGRESS: "In progress", REPLIED: "Replied", ARCHIVED: "Archived" }[row.status],
    })),
    recentChats: recentChats.map(row => ({
      id: row.id, name: row.visitorName?.trim() || "Unnamed visitor",
      status: row.status === "OPEN" ? "Open" : "Closed",
      date: date.format(row.lastMessageAt ?? row.createdAt),
      unread: row._count.messages,
    })),
  };
}

export type DashboardInquiry = Awaited<ReturnType<typeof getAdminDashboard>>["recentInquiries"][number];
export type DashboardChat = Awaited<ReturnType<typeof getAdminDashboard>>["recentChats"][number];
