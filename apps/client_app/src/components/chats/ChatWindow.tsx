'use client';

import MessageComposer from './MessageComposer';
import MessageList from './MessageList';

export default function ChatWindow() {
  return (
    <div className="flex h-full flex-col">
      <header className="border-b border-gray-300 p-4">
        <h2 className="text-lg font-bold">General Chat</h2>
      </header>

      <div className="flex-1 overflow-y-auto p-4">
        <MessageList />
      </div>

      <footer className="border-t border-gray-300 p-4">
        <MessageComposer />
      </footer>
    </div>
  );
}
