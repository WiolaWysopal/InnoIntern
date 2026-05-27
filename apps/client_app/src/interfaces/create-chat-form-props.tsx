import { ChatItem } from '../types/chat';

export interface CreateChatFormProps {
  userId: string;
  profileId: string;
  token: string;
  onChatCreated: (chat: ChatItem) => void;
}
