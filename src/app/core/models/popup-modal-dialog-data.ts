export interface PopupModalDialogData {
  actionButtonText: string;
  title: string;
  closeButtonText?: string;
  name?: string;
  maxCommentLength?: number;
  message?: string;
  messageWithHTML?: string;
  showInput?: boolean;
  highlightMessage?: boolean;
  showMessage?: boolean;
  showCancelButton?: boolean;
  showEditor?: boolean;
  showActionButton?: boolean;
  form?: any,
  showInputPlaceholder?: string;
  alignment?: 'left' | 'right' | 'center';
}
