
export interface IPrompt {
  memberId?: number;
  memberName?: string;
  promptId?: number;
  promptTitle?: string;
  promptContent?: string;
  promptUsageCount?: number;
  promptApprovalStatus?: number;
  promptFlaggedReason?: string;
  promptFlaggedCount: number;
  promptActionDate?: Date;
  memberProfileImageUrl?: string;
}
