import DirectChatInbox from "@/components/admin/pages/DirectChatInbox";
import {adminChatList} from "@/lib/chat-data";
export default async function DirectChatPage(){return <DirectChatInbox initial={await adminChatList()} />;}
