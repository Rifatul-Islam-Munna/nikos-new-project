export type ChatMessageData={id:string;sender:"VISITOR"|"ADMIN";message:string;isRead:boolean;createdAt:string};
export type ChatHistory={startedAt:string|null;status:"OPEN"|"CLOSED";visitorName:string;visitorEmail:string;messages:ChatMessageData[];hasMore:boolean};
export type ChatSummary={id:string;visitorName:string;email:string;page:string;country:string;presence:"Online"|"Offline";unread:number;lastMessage:string;lastMessageTime:string;status:"Open"|"Closed"};
