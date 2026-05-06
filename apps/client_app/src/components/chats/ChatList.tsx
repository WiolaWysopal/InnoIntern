'use client';

import { mockChats } from '../../constants/mock-chats';

export default function ChatList() {
  return (
    <div className="h-full overflow-y-auto">
      <div className="border-b border-gray-300 p-4">
        <h2 className="text-xl font-bold">Chats</h2>
      </div>

      <div className="flex flex-col">
        {mockChats.map((chat) => (
          <button
            key={chat.id}
            className="border-b border-gray-200 p-4 text-left hover:bg-gray-100"
          >
            <p className="font-medium">{chat.name}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
