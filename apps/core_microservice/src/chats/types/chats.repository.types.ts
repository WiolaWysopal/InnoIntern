import { ChatType } from '../enums/chat-type.enum';

export type TCreateChatRecordInput = {
  id: string;
  name: string;
  description: string | null;
  type: ChatType;
  createdById: string;
  updatedById: string | null;
  adminProfileId: string;
  participantProfileIds: string[];
};

export type TUpdateChatRecordInput = {
  name?: string;
  description?: string | null;
  type?: string;
  updatedById: string;
};

export type TChatRequestContext = {
  userId: string;
  profileId: string;
};
