import "server-only";
import { createHash } from "node:crypto";
import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/admin-auth";
import type { Prisma } from "@/generated/prisma/client";
import type { ChatHistory, ChatSummary } from "@/lib/chat-types";

type Tx=Prisma.TransactionClient;
export class ChatError extends Error { constructor(message:string,public status=400){super(message);} }
const hash=(value:string)=>createHash("sha256").update(value).digest("hex");
export function visitorKey(token:string){if(!/^[a-f\d]{64}$/.test(token))throw new ChatError("Chat session unavailable. Reopen chat.",401);return "chat:"+hash(token);}
const empty:ChatHistory={startedAt:null,status:"OPEN",visitorName:"",visitorEmail:"",messages:[],hasMore:false};
async function lock(tx:Tx,key:string){await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${key}, 0))`;}
function text(value:unknown,max:number,required=false){if(typeof value!=="string" || value.length>max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value) || (required&&!value.trim()))throw new ChatError("Enter valid chat details and a message of 1–2000 characters.");return value.trim();}
function nonce(value:unknown){if(typeof value!=="string"||!/^[a-f\d-]{36}$/i.test(value))throw new ChatError("Invalid message request.");return value;}
async function latest(tx:Tx,key:string){return tx.chatConversation.findFirst({where:{visitorId:key},orderBy:[{createdAt:"desc"},{id:"desc"}]});}
async function history(tx:Tx,id:string,before?:string):Promise<ChatHistory>{
  const conversation=await tx.chatConversation.findUniqueOrThrow({where:{id}});
  let boundary;
  if(before){boundary=await tx.chatMessage.findFirst({where:{id:before,conversationId:id}});if(!boundary)throw new ChatError("Invalid history cursor.");}
  const rows=await tx.chatMessage.findMany({where:{conversationId:id,...(boundary?{OR:[{createdAt:{lt:boundary.createdAt}},{createdAt:boundary.createdAt,id:{lt:boundary.id}}]}:{})},orderBy:[{createdAt:"desc"},{id:"desc"}],take:101});
  return {startedAt:conversation.createdAt.toISOString(),status:conversation.status,visitorName:conversation.visitorName||"",visitorEmail:conversation.visitorEmail||"",messages:rows.slice(0,100).reverse().map(row=>({id:row.id,sender:row.sender,message:row.message,isRead:row.isRead,createdAt:row.createdAt.toISOString()})),hasMore:rows.length>100};
}
export async function publicChatHistory(token:string,before?:string){const key=visitorKey(token);return prisma.$transaction(async tx=>{const row=await latest(tx,key);return row?history(tx,row.id,before):empty;});}
export async function publicChatSend(token:string,input:Record<string,unknown>){
  const key=visitorKey(token),message=text(input.message,2000,true),requestId=nonce(input.requestId);
  const name=text(input.name??"",160),email=text(input.email??"",254),page=text(input.page??"/",300);
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new ChatError("Enter a valid email address.");
  if(!/^\/(?!\/)/.test(page)||/[?#\r\n]/.test(page))throw new ChatError("Invalid page path.");
  return prisma.$transaction(async tx=>{
    await lock(tx,key);
    let row=await latest(tx,key);
    const id="v_"+hash(key+requestId);
    const duplicate=await tx.chatMessage.findUnique({where:{id},include:{conversation:{select:{visitorId:true}}}});
    if(duplicate?.conversation.visitorId===key)return history(tx,duplicate.conversationId);
    const now=Date.now(),windowMs=60_000,messageLimit=12;
    const recent=await tx.chatMessage.findMany({
      where:{conversation:{visitorId:key},sender:"VISITOR",createdAt:{gt:new Date(now-windowMs)}},
      orderBy:{createdAt:"desc"},take:messageLimit,select:{createdAt:true},
    });
    if(recent[0]&&now-recent[0].createdAt.getTime()<1500)throw new ChatError("Please wait a moment before sending again.",429);
    if(recent.length>=messageLimit)throw new ChatError("Too many messages. Please try again later.",429);
    if(row?.status==="CLOSED"&&input.startNew!==true)throw new ChatError("This conversation has been closed.",409);
    if(!row||row.status==="CLOSED")row=await tx.chatConversation.create({data:{visitorId:key,visitorName:name||null,visitorEmail:email||null,currentPage:page,status:"OPEN"}});
    await lock(tx,row.id);
    await tx.chatMessage.create({data:{id,conversationId:row.id,sender:"VISITOR",message,isRead:false}});
    await tx.chatConversation.update({where:{id:row.id},data:{lastMessage:message,lastMessageAt:new Date(),currentPage:page,presence:"ONLINE",unreadCount:{increment:1}}});
    return history(tx,row.id);
  });
}
function readIds(value:unknown){if(!Array.isArray(value)||value.length>100||value.some(id=>typeof id!=="string"||id.length>100))throw new ChatError("Invalid read acknowledgement.");return value as string[];}
export async function publicChatSeen(token:string,input:Record<string,unknown>){
  const key=visitorKey(token),ids=readIds(input.ids??[]);
  return prisma.$transaction(async tx=>{const row=await latest(tx,key);if(!row)return;await lock(tx,row.id);
    if(input.offline!==true)await tx.chatMessage.updateMany({where:{conversationId:row.id,sender:"ADMIN",id:{in:ids},isRead:false},data:{isRead:true}});
    await tx.chatConversation.update({where:{id:row.id},data:{presence:input.offline===true?"OFFLINE":"ONLINE"}});
  });
}
async function admin(){const value=await getCurrentAdmin();if(!value)throw new ChatError("Unauthorized.",401);return value;}
export async function adminChatList():Promise<ChatSummary[]>{await admin();const rows=await prisma.chatConversation.findMany({orderBy:[{lastMessageAt:"desc"},{createdAt:"desc"},{id:"desc"}]});return rows.map(row=>({id:row.id,visitorName:row.visitorName||"Visitor",email:row.visitorEmail||"",page:row.currentPage||"—",country:row.country||"—",presence:row.presence==="ONLINE"&&Date.now()-row.updatedAt.getTime()<20000?"Online":"Offline",unread:row.unreadCount,lastMessage:row.lastMessage||"",lastMessageTime:row.lastMessageAt?.toISOString()||row.createdAt.toISOString(),status:row.status==="OPEN"?"Open":"Closed"}));}
export async function adminChatHistory(id:string,before?:string){await admin();return prisma.$transaction(tx=>history(tx,id,before));}
export async function adminChatMutation(id:string,input:Record<string,unknown>){
  const user=await admin();
  if(typeof id!=="string"||id.length>100)throw new ChatError("Invalid conversation.");
  return prisma.$transaction(async tx=>{
    await lock(tx,id);const row=await tx.chatConversation.findUnique({where:{id}});if(!row)throw new ChatError("Conversation not found.",404);
    if(input.action==="reply"){
      const message=text(input.message,2000,true),requestId=nonce(input.requestId),messageId="a_"+hash(user.id+id+requestId);
      if(await tx.chatMessage.findUnique({where:{id:messageId}}))return;
      if(row.status==="CLOSED")throw new ChatError("Reopen this conversation before replying.",409);
      const recent=await tx.chatMessage.findFirst({where:{conversationId:id,sender:"ADMIN"},orderBy:[{createdAt:"desc"},{id:"desc"}]});
      if(recent&&Date.now()-recent.createdAt.getTime()<1000)throw new ChatError("Please wait a moment before replying again.",429);
      await tx.chatMessage.create({data:{id:messageId,conversationId:id,sender:"ADMIN",adminUserId:user.id,message,isRead:false}});
      await tx.chatConversation.update({where:{id},data:{lastMessage:message,lastMessageAt:new Date()}});
    }else if(input.action==="read"){
      await tx.chatMessage.updateMany({where:{conversationId:id,sender:"VISITOR",id:{in:readIds(input.ids)},isRead:false},data:{isRead:true}});
      const unreadCount=await tx.chatMessage.count({where:{conversationId:id,sender:"VISITOR",isRead:false}});
      await tx.chatConversation.update({where:{id},data:{unreadCount}});
    }else if(input.action==="status"&&(input.status==="OPEN"||input.status==="CLOSED"))await tx.chatConversation.update({where:{id},data:{status:input.status}});
    else throw new ChatError("Invalid chat action.");
  });
}
