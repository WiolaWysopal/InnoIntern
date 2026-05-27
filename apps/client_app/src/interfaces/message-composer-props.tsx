import { MessageItem } from '../types/message';

export interface MessageComposerProps {
  chatId: string;
  userId: string;
  profileId: string;
  token: string | null;
  onMessageCreated: (message: MessageItem) => void;
}
