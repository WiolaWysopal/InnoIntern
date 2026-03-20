import { ChatType } from '../enums/chat-type.enum';
import { ParticipantRole } from '../enums/participant-role.enum';

export type TCreateChatParticipantRecordInput = {
  id: string;
  profileId: string;
  role: ParticipantRole;
  joinedAt: Date;
  leftAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  createdById: string;
  updatedById: string | null;
};

export type TCreateChatRecordInput = {
  id: string;
  name: string;
  description: string | null;
  type: ChatType;
  createdAt: Date;
  updatedAt: Date;
  createdById: string;
  updatedById: string | null;
  participants: TCreateChatParticipantRecordInput[];
};

export type TUpdateChatRecordInput = {
  name?: string;
  description?: string;
  type?: string;
  updatedAt: Date;
  updatedById: string;
};

export type TChatRequestContext = {
  userId: string;
  profileId: string;
};
