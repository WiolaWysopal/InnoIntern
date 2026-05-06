export interface ChatParticipant {
  profileId: string;
  role: 'admin' | 'member';
  leftAt?: string | null;
}

export interface ChatItem {
  id: string;
  name: string;
  description?: string | null;
  type: 'private' | 'group';

  createdAt?: string;
  updatedAt?: string;

  participants?: ChatParticipant[];
}
