import { apiRequest } from './api-client';
import { MessageItem } from '../types/message';

const CORE_API = process.env.NEXT_PUBLIC_CORE_API_URL;

export async function getMessages(
  chatId: string,
  profileId: string
): Promise<MessageItem[]> {
  return apiRequest<MessageItem[]>(`${CORE_API}/messages?chatId=${chatId}`, {
    headers: {
      'x-profile-id': profileId,
    },
  });
}

export async function createMessage(
  data: {
    chatId: string;
    content: string;
    replyToMessageId?: string;
    assetIds?: string[];
  },
  userId: string,
  profileId: string
): Promise<MessageItem> {
  return apiRequest<MessageItem>(`${CORE_API}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': userId,
      'x-profile-id': profileId,
    },
    body: JSON.stringify(data),
  });
}
