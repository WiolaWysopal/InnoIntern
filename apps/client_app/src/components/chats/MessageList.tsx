'use client';

import { useEffect, useState } from 'react';
import MessageItem from './MessageItem';
import { getMessages } from '../../lib/messages-api';
import { MessageItem as MessageItemType } from '../../types/message';

interface MessageListProps {
  chatId: string;
  profileId: string;
}

export default function MessageList({ chatId, profileId }: MessageListProps) {
  const [messages, setMessages] = useState<MessageItemType[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    async function loadMessages() {
      try {
        setIsLoading(true);
        const data = await getMessages(chatId, profileId);
        setMessages(data);
      } finally {
        setIsLoading(false);
      }
    }

    loadMessages();
  }, [chatId, profileId]);

  if (isLoading) {
    return <p className="text-gray-500">Loading messages...</p>;
  }

  if (messages.length === 0) {
    return <p className="text-gray-500">No messages yet.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {messages.map((message) => (
        <MessageItem
          key={message.id}
          message={message}
          isOwnMessage={message.profileId === profileId}
        />
      ))}
    </div>
  );
}
