"use client";
import { useCallback,useEffect,useMemo,useRef,useState } from "react";
import ChatMessages from "@/components/shared/ChatMessages";
import {chatRequest,mergeChatHistory} from "@/lib/chat-client";
import type {ChatSummary,ChatHistory} from "@/lib/chat-types";
type ChatStatus="Open"|"Closed";
const formatTime=(value:string)=>new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Dhaka",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(value));
export default function DirectChatInbox({initial}:{initial:ChatSummary[]}){
 const [conversations,setConversations]=useState(initial),[selectedId,setSelectedId]=useState<string|null>(null),[history,setHistory]=useState<ChatHistory|null>(null);
 const [filter,setFilter]=useState<"All"|"Unread"|"Online"|"Closed">("All"),[search,setSearch]=useState(""),[reply,setReply]=useState(""),[error,setError]=useState(""),[pending,setPending]=useState(false);
 const active=useRef<string|null>(null),busy=useRef(false),polling=useRef(false),lastList=useRef(0),requestId=useRef<string|null>(null);
 const loadHistory=useCallback(async(id:string)=>{
   const next=await chatRequest<ChatHistory>("/api/admin/chat?id="+encodeURIComponent(id));if(active.current!==id)return;
   setHistory(previous=>mergeChatHistory(previous,next));
   const ids=next.messages.filter(item=>item.sender==="VISITOR"&&!item.isRead).map(item=>item.id);
   if(ids.length&&!document.hidden&&active.current===id){await chatRequest("/api/admin/chat",{action:"read",id,ids});setConversations(current=>current.map(row=>row.id===id?{...row,unread:Math.max(0,row.unread-ids.length)}:row));}
 },[]);
 const poll=useCallback(async()=>{if(polling.current||document.hidden)return;polling.current=true;try{
   if(Date.now()-lastList.current>=8000){const rows=await chatRequest<ChatSummary[]>("/api/admin/chat");setConversations(rows);lastList.current=Date.now();}
   if(active.current)await loadHistory(active.current);
 }catch(reason){setError(reason instanceof Error?reason.message:"Chat unavailable.");}finally{polling.current=false;}},[loadHistory]);
 useEffect(()=>{const timer=setInterval(()=>void poll(),4000);const visible=()=>{if(!document.hidden)void poll();};document.addEventListener("visibilitychange",visible);return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",visible);};},[poll]);
 const selected=conversations.find(row=>row.id===selectedId);
 const filtered=useMemo(()=>conversations.filter(row=>(row.visitorName+row.email+row.country).toLowerCase().includes(search.toLowerCase())&&(filter==="All"||filter==="Unread"&&row.unread>0||filter==="Online"&&row.presence==="Online"||filter==="Closed"&&row.status==="Closed")),[conversations,search,filter]);
 const totalUnread=conversations.reduce((sum,row)=>sum+row.unread,0),onlineCount=conversations.filter(row=>row.presence==="Online").length;
 function selectConversation(id:string){active.current=id;setSelectedId(id);setHistory(null);setReply("");requestId.current=null;setError("");void loadHistory(id).catch(()=>setError("Could not load conversation."));}
 async function sendReply(){if(busy.current||!active.current||!reply.trim())return;busy.current=true;setPending(true);setError("");const id=active.current;requestId.current??=crypto.randomUUID();try{await chatRequest("/api/admin/chat",{action:"reply",id,message:reply,requestId:requestId.current});if(active.current===id){setReply("");requestId.current=null;await loadHistory(id);}lastList.current=0;await poll();}catch(reason){setError(reason instanceof Error?reason.message:"Reply failed.");}finally{busy.current=false;setPending(false);}}
 async function updateStatus(id:string,status:ChatStatus){if(busy.current)return;busy.current=true;setPending(true);try{await chatRequest("/api/admin/chat",{action:"status",id,status:status==="Open"?"OPEN":"CLOSED"});setConversations(current=>current.map(row=>row.id===id?{...row,status}:row));await loadHistory(id);}catch(reason){setError(reason instanceof Error?reason.message:"Status update failed.");}finally{busy.current=false;setPending(false);}}
 async function loadEarlier(){const id=active.current;if(!id||!history?.hasMore||polling.current)return;polling.current=true;try{const next=await chatRequest<ChatHistory>("/api/admin/chat?id="+encodeURIComponent(id)+"&before="+encodeURIComponent(history.messages[0].id));if(active.current===id){setHistory(previous=>mergeChatHistory(previous,next));const ids=next.messages.filter(item=>item.sender==="VISITOR"&&!item.isRead).map(item=>item.id);if(ids.length&&!document.hidden)await chatRequest("/api/admin/chat",{action:"read",id,ids});}}catch{setError("Could not load earlier messages.");}finally{polling.current=false;}}
  return (
    <div className="pb-20">
      {error && <p role="status" className="mb-4 text-sm text-red-700">{error}</p>}
      {/* HEADER */}
      <div className="mb-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
          Communication
        </p>

        <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
          Direct Live Chat
        </h1>

        <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
          Manage website visitor conversations, unread messages and live
          replies.
        </p>
      </div>

      {/* STATS */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Conversations"
          value={String(conversations.length)}
        />

        <StatCard
          label="Unread Messages"
          value={String(totalUnread)}
        />

        <StatCard
          label="Online Visitors"
          value={String(onlineCount)}
        />

        <StatCard
          label="Open Chats"
          value={String(
            conversations.filter(
              (item) => item.status === "Open"
            ).length
          )}
        />
      </div>

      {/* CHAT APP */}
      <div className="grid min-h-[720px] overflow-hidden border border-black/5 bg-white xl:grid-cols-[360px_1fr]">
        {/* LEFT SIDEBAR */}
        <aside className="border-r border-black/5">
          {/* SEARCH */}
          <div className="border-b border-black/5 p-4">
            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search chats..."
              className="w-full border border-black/10 bg-white px-4 py-3 text-[11px] outline-none focus:border-black/30"
            />

            <div className="mt-3 flex flex-wrap gap-2">
              {(["All", "Unread", "Online", "Closed"] as const).map(
                (item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setFilter(item)}
                    className={`px-3 py-2 text-[9px] ${
                      filter === item
                        ? "bg-[#1d1d1b] text-white"
                        : "border border-black/10 bg-white text-black/55"
                    }`}
                  >
                    {item}
                  </button>
                )
              )}
            </div>
          </div>

          {/* CHAT LIST */}
          <div className="max-h-[650px] overflow-y-auto">
            {filtered.map((chat) => (
              <button
                key={chat.id}
                type="button"
                onClick={() =>
                  selectConversation(chat.id)
                }
                className={`w-full border-b border-black/5 p-4 text-left transition ${
                  selectedId === chat.id
                    ? "bg-[#eee8e1]"
                    : "bg-white hover:bg-[#f8f6f3]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          chat.presence === "Online"
                            ? "bg-green-500"
                            : "bg-black/20"
                        }`}
                      />

                      <p className="truncate text-[12px] font-medium text-[#1d1d1b]">
                        {chat.visitorName}
                      </p>
                    </div>

                    <p className="mt-1 truncate text-[9px] text-black/30">
                      {chat.email}
                    </p>
                  </div>

                  {chat.unread > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1d1d1b] px-1 text-[9px] text-white">
                      {chat.unread}
                    </span>
                  )}
                </div>

                <p className="mt-3 line-clamp-2 text-[10px] leading-5 text-black/45">
                  {chat.lastMessage}
                </p>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-[9px] text-black/25">
                    {chat.country}
                  </span>

                  <span className="text-[9px] text-black/25">
                    {formatTime(chat.lastMessageTime)}
                  </span>
                </div>
              </button>
            ))}

            {filtered.length === 0 && (
              <div className="p-8 text-center">
                <p className="text-[11px] font-medium">
                  No conversations
                </p>
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT CHAT */}
        {selected ? (
          <div className="flex h-[720px] min-h-0 min-w-0 flex-col">
            {/* CHAT HEADER */}
            <div className="flex flex-col justify-between gap-4 border-b border-black/5 px-5 py-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      selected.presence === "Online"
                        ? "bg-green-500"
                        : "bg-black/20"
                    }`}
                  />

                  <h2 className="text-[15px] font-medium text-[#1d1d1b]">
                    {selected.visitorName}
                  </h2>
                </div>

                <p className="mt-1 text-[9px] text-black/35">
                  {selected.presence} · {selected.country}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <select
                  aria-label="Conversation status" disabled={pending} value={selected.status}
                  onChange={(event) =>
                    updateStatus(
                      selected.id,
                      event.target.value as ChatStatus
                    )
                  }
                  className="border border-black/10 bg-white px-3 py-2 text-[10px] outline-none"
                >
                  <option value="Open">
                    Open
                  </option>
                  <option value="Closed">
                    Closed
                  </option>
                </select>

                <a
                  href={selected.email ? `mailto:${encodeURIComponent(selected.email)}` : undefined}
                  className="border border-black/10 bg-white px-3 py-2 text-[10px]"
                >
                  Email
                </a>
              </div>
            </div>

            {/* VISITOR INFO */}
            <div className="grid gap-4 border-b border-black/5 bg-[#f8f6f3] px-5 py-4 sm:grid-cols-3">
              <Info
                label="Email"
                value={selected.email}
              />

              <Info
                label="Current Page"
                value={selected.page}
              />

              <Info
                label="Country"
                value={selected.country}
              />
            </div>

            {/* MESSAGES */}
            <ChatMessages messages={history?.messages||[]} admin hasMore={history?.hasMore} onEarlier={()=>void loadEarlier()} />

            {/* REPLY */}
            <div className="border-t border-black/5 bg-white p-4">
              <textarea
                aria-label="Admin chat reply" maxLength={2000} disabled={pending || selected.status === "Closed"} value={reply}
                onChange={(event) =>
                  { setReply(event.target.value); requestId.current=null; }
                }
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey && !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();
                    sendReply();
                  }
                }}
                rows={3}
                placeholder="Write a reply..."
                className="w-full resize-none border border-black/10 bg-white px-4 py-3 text-[11px] leading-6 outline-none focus:border-black/30"
              />

              <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <p className="text-[9px] text-black/30">
                  Enter to send · Shift + Enter for a new line
                </p>

                <button
                  type="button"
                  onClick={()=>void sendReply()} disabled={pending || !reply.trim() || selected.status === "Closed"}
                  className="bg-[#1d1d1b] px-6 py-3 text-[10px] font-medium text-white disabled:opacity-40"
                >
                  Send Reply
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex min-h-[720px] items-center justify-center bg-[#f8f6f3]">
            <p className="text-[11px] text-black/35">
              Select a conversation
            </p>
          </div>
        )}
      </div>

      {/* BACKEND NOTE */}
      <div className="mt-5 border border-black/5 bg-[#eee8e1] p-5">
        <p className="text-[11px] font-medium text-[#1d1d1b]">
          Real-Time Integration
        </p>

        <p className="mt-2 max-w-3xl text-[11px] leading-5 text-black/45">
          Conversations and messages are stored in PostgreSQL. Active chats refresh every 4 seconds, and the inbox every 8 seconds while this tab is visible. Only Open and Closed statuses are supported.
        </p>
      </div>
    </div>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-[8px] uppercase tracking-[0.13em] text-black/25">
        {label}
      </p>

      <p className="mt-1 break-words text-[10px] text-black/55">
        {value}
      </p>
    </div>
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