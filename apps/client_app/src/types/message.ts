export interface MessageAsset {
  id: string;
  url?: string;
}

export interface MessageItem {
  id: string;

  chatId: string;
  profileId: string;

  content: string;

  deleted: boolean;
  isEdited: boolean;

  createdAt: string;
  updatedAt: string;

  replyToMessageId?: string | null;

  assets?: MessageAsset[];
}
