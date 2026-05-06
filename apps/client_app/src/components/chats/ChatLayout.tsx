'use client';

import ChatList from './ChatList';
import ChatWindow from './ChatWindow';

export default function ChatLayout() {
  return (
    <div className="flex h-full">
      <aside className="w-80 border-r border-gray-300">
        <ChatList />
      </aside>

      <section className="flex-1">
        <ChatWindow />
      </section>
    </div>
  );
}
