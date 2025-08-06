export interface IChatPromptCostDetails {
    prompt: string;
    isLibraryPrompt: boolean;
    totalTokens: number;
    cost: number;
    memberName: string;
    memberProfileImageUrl: string;
}