export interface MessageAssetData {
  id: string;
  fileName?: string;
  filePath?: string;
  fileType?: string;
  url?: string;
}

export interface MessageAsset {
  id: string;
  fileName?: string;
  filePath?: string;
  fileType?: string;
  url?: string;
  asset?: MessageAssetData;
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
