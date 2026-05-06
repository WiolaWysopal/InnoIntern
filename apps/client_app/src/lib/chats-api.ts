import { apiRequest } from './api-client';
import { ChatItem } from '../types/chat';

const CORE_API = process.env.NEXT_PUBLIC_CORE_API_URL;

export async function getChats(profileId: string): Promise<ChatItem[]> {
  return apiRequest<ChatItem[]>(`${CORE_API}/chats`, {
    headers: {
      'x-profile-id': profileId,
    },
  });
}

export async function getChatById(
  chatId: string,
  profileId: string
): Promise<ChatItem> {
  return apiRequest<ChatItem>(`${CORE_API}/chats/${chatId}`, {
    headers: {
      'x-profile-id': profileId,
    },
  });
}

export async function createChat(
  data: {
    name: string;
    description?: string;
    type?: 'private' | 'group';
    participantProfileIds?: string[];
  },
  userId: string,
  profileId: string
): Promise<ChatItem> {
  return apiRequest<ChatItem>(`${CORE_API}/chats`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': userId,
      'x-profile-id': profileId,
    },
    body: JSON.stringify(data),
  });
}
