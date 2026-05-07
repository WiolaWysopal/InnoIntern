'use client';

import { useEffect, useState } from 'react';
import { ChatItem } from '../../types/chat';
import { MessageItem } from '../../types/message';
import { getMessages } from '../../lib/messages-api';
import { connectChatSocket, disconnectChatSocket } from '../../lib/chat-socket';
import MessageList from './MessageList';
import MessageComposer from './MessageComposer';
import { getUsers } from '../../lib/profile-api';

interface ChatWindowProps {
  chat: ChatItem | null;
  userId: string;
  profileId: string | null;
  token: string | null;
}

export default function ChatWindow({
  chat,
  userId,
  profileId,
  token,
}: ChatWindowProps) {
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [typingProfileIds, setTypingProfileIds] = useState<string[]>([]);
  const [profileNames, setProfileNames] = useState<Record<string, string>>({});

  useEffect(() => {
    async function loadProfileNames() {
      if (!token) return;

      try {
        const users = await getUsers(token);

        const names = users.reduce<Record<string, string>>((acc, user) => {
          user.profiles?.forEach((profile) => {
            acc[profile.id] = profile.displayName || profile.username;
          });

          return acc;
        }, {});

        setProfileNames(names);
      } catch {
        setProfileNames({});
      }
    }

    loadProfileNames();
  }, [token]);

  useEffect(() => {
    async function loadMessages() {
      if (!chat || !profileId) return;

      try {
        setIsLoading(true);
        const data = await getMessages(chat.id, profileId);
        setMessages(data);
      } finally {
        setIsLoading(false);
      }
    }

    loadMessages();
  }, [chat, profileId]);

  useEffect(() => {
    if (!chat || !token) return;

    const socket = connectChatSocket(token);

    socket.emit('chat:join', { chatId: chat.id });

    socket.on(
      'typing:started',
      (payload: { chatId: string; profileId: string }) => {
        if (payload.chatId !== chat.id || payload.profileId === profileId)
          return;

        setTypingProfileIds((prev) =>
          prev.includes(payload.profileId) ? prev : [...prev, payload.profileId]
        );
      }
    );

    socket.on(
      'typing:stopped',
      (payload: { chatId: string; profileId: string }) => {
        if (payload.chatId !== chat.id) return;

        setTypingProfileIds((prev) =>
          prev.filter((id) => id !== payload.profileId)
        );
      }
    );

    socket.on('message:created', (message: MessageItem) => {
      if (message.chatId !== chat.id) return;

      setMessages((prev) => {
        const exists = prev.some((item) => item.id === message.id);
        if (exists) return prev;

        return [...prev, message];
      });
    });

    socket.on('message:updated', (updatedMessage: MessageItem) => {
      setMessages((prev) =>
        prev.map((message) =>
          message.id === updatedMessage.id ? updatedMessage : message
        )
      );
    });

    socket.on(
      'message:deleted',
      (payload: { messageId: string; chatId: string }) => {
        if (payload.chatId !== chat.id) return;

        setMessages((prev) =>
          prev.map((message) =>
            message.id === payload.messageId
              ? { ...message, deleted: true, content: '' }
              : message
          )
        );
      }
    );

    return () => {
      socket.emit('chat:leave', { chatId: chat.id });
      socket.off('message:created');
      socket.off('message:updated');
      socket.off('message:deleted');
      socket.off('typing:started');
      socket.off('typing:stopped');
      disconnectChatSocket();
    };
  }, [chat, token]);

  function handleMessageCreated(message: MessageItem) {
    setMessages((prev) => {
      const exists = prev.some((item) => item.id === message.id);
      if (exists) return prev;

      return [...prev, message];
    });
  }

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
        <MessageList
          messages={messages}
          profileId={profileId}
          isLoading={isLoading}
          token={token}
          profileNames={profileNames}
        />

        {typingProfileIds.length > 0 && (
          <p className="mt-2 text-sm text-gray-500">
            {typingProfileIds
              .map((id) => profileNames[id] ?? 'Someone')
              .join(', ')}{' '}
            {typingProfileIds.length === 1 ? 'is' : 'are'} typing...
          </p>
        )}
      </div>

      <footer className="border-t border-gray-300 p-4">
        <MessageComposer
          chatId={chat.id}
          userId={userId}
          profileId={profileId}
          token={token}
          onMessageCreated={handleMessageCreated}
        />
      </footer>
    </div>
  );
}
