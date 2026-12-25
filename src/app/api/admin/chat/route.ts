import { adminChatList,adminChatHistory,adminChatMutation } from "@/lib/chat-data";
import { chatJson,chatFailure,chatBody } from "@/lib/chat-http";
export async function GET(request:Request){try{const query=new URL(request.url).searchParams;const id=query.get("id");return chatJson(id?await adminChatHistory(id,query.get("before")||undefined):await adminChatList());}catch(error){return chatFailure(error);}}
export async function POST(request:Request){try{const input=await chatBody(request);await adminChatMutation(String(input.id||""),input);return chatJson({success:true});}catch(error){return chatFailure(error);}}
