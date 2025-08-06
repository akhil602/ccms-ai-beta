export interface ChatHistoryDetails {
    createdOn: Date;
    chats:ChatDetails[];
}

export interface ChatDetails{
    chatId: string;
    title: string;
    isEdit?:boolean;
}