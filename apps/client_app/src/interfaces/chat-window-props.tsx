import { ChatItem } from '../types/chat';

export interface ChatWindowProps {
  chat: ChatItem | null;
  userId: string;
  profileId: string | null;
  token: string | null;
}
