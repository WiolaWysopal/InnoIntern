'use client';

import { ChatItem } from '../../types/chat';

interface ChatListProps {
  chats: ChatItem[];
  activeChatId: string | null;
  onSelectChat: (chat: ChatItem) => void;
}

export default function ChatList({
  chats,
  activeChatId,
  onSelectChat,
}: ChatListProps) {
  return (
    <div className="h-full overflow-y-auto">
      <div className="border-b border-gray-300 p-4">
        <h2 className="text-xl font-bold">Chats</h2>
      </div>

      {chats.length === 0 ? (
        <p className="p-4 text-gray-500">No chats yet.</p>
      ) : (
        <div className="flex flex-col">
          {chats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => onSelectChat(chat)}
              className={`border-b border-gray-200 p-4 text-left hover:bg-gray-100 ${
                activeChatId === chat.id ? 'bg-gray-100 font-semibold' : ''
              }`}
            >
              <p>{chat.name}</p>
              <p className="mt-1 text-xs uppercase text-gray-400">
                {chat.type}
              </p>
              {chat.description && (
                <p className="mt-1 text-sm text-gray-500">{chat.description}</p>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
