'use client';

import { useEffect, useState } from 'react';
import ChatList from './ChatList';
import ChatWindow from './ChatWindow';
import { useAuth } from '../../context/auth-context';
import { getUserById } from '../../lib/profile-api';
import { getChats } from '../../lib/chats-api';
import { ChatItem } from '../../types/chat';
import CreateChatForm from './CreateChatForm';
import { connectChatSocket } from '../../lib/chat-socket';

export default function ChatLayout() {
  const { user, token, isLoading } = useAuth();

  const [profileId, setProfileId] = useState<string | null>(null);
  const [chats, setChats] = useState<ChatItem[]>([]);
  const [activeChat, setActiveChat] = useState<ChatItem | null>(null);
  const [isChatsLoading, setIsChatsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadChats() {
    if (!user?.id || !token) return;

    try {
      setIsChatsLoading(true);
      setError(null);

      const userDetails = await getUserById(user.id, token);
      const currentProfileId = userDetails.profiles?.[0]?.id;

      if (!currentProfileId) {
        setError('No profile found for current user.');
        return;
      }

      setProfileId(currentProfileId);

      const chatsData = await getChats(currentProfileId);
      setChats(chatsData);
      setActiveChat(chatsData[0] ?? null);
    } catch {
      setError('Failed to load chats.');
    } finally {
      setIsChatsLoading(false);
    }
  }

  useEffect(() => {
    if (!isLoading) {
      loadChats();
    }
  }, [isLoading, token, user?.id]);

  useEffect(() => {
    if (!token) return;

    const socket = connectChatSocket(token);

    socket.on('chat:created', (chat: ChatItem) => {
      setChats((prev) => {
        const exists = prev.some((item) => item.id === chat.id);
        if (exists) return prev;

        return [chat, ...prev];
      });
    });

    return () => {
      socket.off('chat:created');
    };
  }, [token]);

  if (isLoading || isChatsLoading) {
    return <div className="p-6">Loading chats...</div>;
  }

  if (!token || !user) {
    return <div className="p-6">You must be logged in to view chats.</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  function handleChatCreated(chat: ChatItem) {
    setChats((prev) => [chat, ...prev]);
    setActiveChat(chat);
  }

  return (
    <div className="flex h-full overflow-hidden">
      <aside className="flex w-80 flex-col border-r border-gray-300 bg-white">
        <div className="shrink-0">
          <button
            type="button"
            onClick={loadChats}
            className="m-4 rounded border border-gray-300 px-3 py-2 text-sm hover:bg-gray-100"
          >
            Refresh chats
          </button>

          {profileId && (
            <CreateChatForm
              userId={user.id}
              profileId={profileId}
              token={token}
              onChatCreated={handleChatCreated}
            />
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          <ChatList
            chats={chats}
            activeChatId={activeChat?.id ?? null}
            onSelectChat={setActiveChat}
          />
        </div>
      </aside>

      <section className="min-w-0 flex-1">
        <ChatWindow
          chat={activeChat}
          userId={user.id}
          profileId={profileId}
          token={token}
        />
      </section>
    </div>
  );
}
