import { ChatItem } from '../types/chat';

export interface ChatListProps {
  chats: ChatItem[];
  activeChatId: string | null;
  onSelectChat: (chat: ChatItem) => void;
}
