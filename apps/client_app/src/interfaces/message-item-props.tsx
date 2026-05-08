import { MessageItem as MessageItemType } from '../types/message';

export interface MessageItemProps {
  message: MessageItemType;
  isOwnMessage: boolean;
  token: string | null;
  authorName?: string;
}
