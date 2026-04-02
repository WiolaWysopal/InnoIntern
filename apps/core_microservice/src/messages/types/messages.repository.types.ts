export type TCreateMessageRecordInput = {
  id: string;
  chatId: string;
  profileId: string;
  content: string;
  replyToMessageId: string | null;
  assetIds?: string[];
  isEdited: boolean;
  deleted: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdById: string;
  updatedById: string | null;
};

export type TUpdateMessageRecordInput = {
  content?: string;
  isEdited?: boolean;
  deleted?: boolean;
  updatedAt: Date;
  updatedById: string;
};

export type TFindMessagesQuery = {
  chatId: string;
  includeDeleted?: boolean;
};
