import "server-only";
import { ChatError } from "@/lib/chat-data";
export function chatJson(value:unknown,status=200){return Response.json(value,{status,headers:{"Cache-Control":"no-store, private","Vary":"Cookie","X-Content-Type-Options":"nosniff"}});}
export function chatFailure(error:unknown){return chatJson({error:error instanceof ChatError?error.message:"Chat is temporarily unavailable. Please try again."},error instanceof ChatError?error.status:500);}
export async function chatBody(request:Request){
  const origin=request.headers.get("origin");
  // HTTPS terminates at the reverse proxy; request.url may use the internal HTTP origin.
  if(origin!=="https://nikosarvanitidis.com"&&origin!==new URL(request.url).origin)throw new ChatError("Invalid request origin.",403);
  const reader=request.body?.getReader();if(!reader)throw new ChatError("Invalid request.");
  let size=0,raw="";const decoder=new TextDecoder();
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>16000){await reader.cancel();throw new ChatError("Chat request is too large.",413);}raw+=decoder.decode(value,{stream:true});}
  try{const value=JSON.parse(raw+decoder.decode());if(!value||typeof value!=="object"||Array.isArray(value))throw new Error();return value as Record<string,unknown>;}catch{throw new ChatError("Invalid request.");}
}
