import type { ChatMessageData,ChatHistory } from "@/lib/chat-types";
export async function chatRequest<T>(url:string,body?:unknown,signal?:AbortSignal):Promise<T>{
  const response=await fetch(url,{credentials:"same-origin",cache:"no-store",signal,...(body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{})});
  const data=await response.json();if(!response.ok)throw new Error(data.error||"Chat is temporarily unavailable.");return data as T;
}
export function mergeChatMessages(previous:ChatMessageData[],incoming:ChatMessageData[]){return [...new Map([...previous,...incoming].map(message=>[message.id,message])).values()].sort((a,b)=>a.createdAt.localeCompare(b.createdAt)||a.id.localeCompare(b.id));}

export function mergeChatHistory(previous:ChatHistory|null,next:ChatHistory):ChatHistory{
  if(previous?.startedAt!==next.startedAt)return next;
  const first=previous?.messages[0],incoming=next.messages[0];
  const olderLoaded=first&&incoming&&(first.createdAt<incoming.createdAt||(first.createdAt===incoming.createdAt&&first.id<incoming.id));
  return {...next,hasMore:olderLoaded?previous!.hasMore:next.hasMore,messages:mergeChatMessages(previous?.messages||[],next.messages)};
}
