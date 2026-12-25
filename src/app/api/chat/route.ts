import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { publicChatHistory,publicChatSend,publicChatSeen,ChatError } from "@/lib/chat-data";
import { chatJson,chatFailure,chatBody } from "@/lib/chat-http";
import { chatIpLimiter, rateKey, trustedClientIp } from "@/lib/rate-limit";
const cookieName="nikos_chat_session";
export async function GET(request:Request){try{const store=await cookies();let token=store.get(cookieName)?.value;
  if(!token||!/^[a-f\d]{64}$/.test(token)){token=randomBytes(32).toString("hex");store.set(cookieName,token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:60*60*24*30});}
  return chatJson(await publicChatHistory(token,new URL(request.url).searchParams.get("before")||undefined));
}catch(error){return chatFailure(error);}}
export async function POST(request:Request){try{const input=await chatBody(request);const token=(await cookies()).get(cookieName)?.value;if(!token)throw new ChatError("Open chat before sending a message.",401);
  if(input.action==="send"){
    const ip=trustedClientIp(request.headers);
    if(ip&&!chatIpLimiter.take([{key:rateKey("chat-ip",ip),limit:60,windowMs:60_000}]))throw new ChatError("Too many chat requests. Please try again later.",429);
    return chatJson(await publicChatSend(token,input));
  }
  if(input.action==="read"){await publicChatSeen(token,input);return chatJson({success:true});}
  throw new ChatError("Invalid chat action.");
}catch(error){return chatFailure(error);}}
