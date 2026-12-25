"use client";
import { useEffect,useRef } from "react";
import type { ChatMessageData } from "@/lib/chat-types";
export default function ChatMessages({messages,admin=false,hasMore=false,onEarlier}:{messages:ChatMessageData[];admin?:boolean;hasMore?:boolean;onEarlier?:()=>void}){
  const box=useRef<HTMLDivElement>(null),nearBottom=useRef(true);
  const last=messages.at(-1)?.id;
  useEffect(()=>{if(box.current&&nearBottom.current)box.current.scrollTop=box.current.scrollHeight;},[last]);
  return <div ref={box} role="log" aria-label="Chat messages" aria-live="polite" onScroll={()=>{const node=box.current;if(node)nearBottom.current=node.scrollHeight-node.scrollTop-node.clientHeight<90;}} className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-[#f3f0ec] p-4">
    {hasMore&&<button type="button" onClick={onEarlier} className="text-xs underline focus-visible:outline-2">Load earlier messages</button>}
    {messages.length===0&&<p className="text-sm text-black/55">Send a message to begin. We’ll reply here when available.</p>}
    {messages.map(message=><div key={message.id} className={`flex ${(admin?message.sender==="ADMIN":message.sender==="VISITOR")?"justify-end":"justify-start"}`}><div className={`max-w-[85%] px-4 py-3 ${(admin?message.sender==="ADMIN":message.sender==="VISITOR")?"bg-[#1d1d1b] text-white":"border border-black/5 bg-white text-[#1d1d1b]"}`}><p className="whitespace-pre-wrap break-words text-[12px] leading-6 [overflow-wrap:anywhere]">{message.message}</p><p className="mt-2 text-[9px] opacity-65">{message.sender==="ADMIN"?"Studio":"Visitor"} · {new Date(message.createdAt).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}{(admin?message.sender==="ADMIN":message.sender==="VISITOR")&&message.isRead?" · Read":""}</p></div></div>)}
  </div>;
}
