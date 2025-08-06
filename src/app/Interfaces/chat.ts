import { PreferenceType } from "../shared/interface/enums/preferanceType.enum";

export interface Chat {
  id: string;
  title: string;
  date: Date;
}

export interface LibrarySearchResponse {
  id: number;
  category: { id: number; name: string };
  framework: { id: number; name: string };
  memberId: number;
  content: string;
  createdBy: string;
  name: string;
  description: string;
  createdOn: Date;
  usageCount: number;
  outcomeEfficacy: number;
  promptRatings?: [];
  memberFlaggedDetails?: string;
  memberProfileImageUrl: string;
  downvoteCount: number;
  upvoteCount:number;
}

export interface Message {
  role: string;
  content: string;
  isEdit?: boolean;
  preferenceType:PreferenceType;
  promptId: number;
  tokenUsage: MessageTokenUsage;
}

export interface MessageTokenUsage {
    completionTokens: number;
    promptTokens: number;
    totalTokens: number;
}

export interface ChatChoice {
  message: Message;
}