'use client';

import { ChatItem } from '../../types/chat';
import MessageList from './MessageList';
import MessageComposer from './MessageComposer';

interface ChatWindowProps {
  chat: ChatItem | null;
  userId: string;
  profileId: string | null;
}

export default function ChatWindow({
  chat,
  userId,
  profileId,
}: ChatWindowProps) {
  if (!chat || !profileId) {
    return (
      <div className="flex h-full items-center justify-center text-gray-500">
        Select a chat to start messaging.
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <header className="border-b border-gray-300 p-4">
        <h2 className="text-lg font-bold">{chat.name}</h2>
        {chat.description && (
          <p className="text-sm text-gray-500">{chat.description}</p>
        )}
      </header>

      <div className="flex-1 overflow-y-auto p-4">
        <MessageList chatId={chat.id} profileId={profileId} />
      </div>

      <footer className="border-t border-gray-300 p-4">
        <MessageComposer
          chatId={chat.id}
          userId={userId}
          profileId={profileId}
        />
      </footer>
    </div>
  );
}
