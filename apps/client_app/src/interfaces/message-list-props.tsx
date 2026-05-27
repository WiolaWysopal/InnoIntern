import { MessageItem as MessageItemType } from '../types/message';

export interface MessageListProps {
  messages: MessageItemType[];
  profileId: string;
  isLoading: boolean;
  token: string | null;
  profileNames: Record<string, string>;
}
