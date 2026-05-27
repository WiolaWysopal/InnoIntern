'use client';

import MessageItem from './MessageItem';
import { MessageListProps } from '../../interfaces/message-list-props';

export default function MessageList({
  messages,
  profileId,
  isLoading,
  token,
  profileNames,
}: MessageListProps) {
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
          token={token}
          authorName={profileNames[message.profileId]}
        />
      ))}
    </div>
  );
}
