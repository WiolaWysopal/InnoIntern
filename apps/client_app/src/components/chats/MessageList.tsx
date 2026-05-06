'use client';

import { mockMessages } from '../../constants/mock-messages';
import MessageItem from './MessageItem';

export default function MessageList() {
  return (
    <div className="flex flex-col gap-3">
      {mockMessages.map((message) => (
        <MessageItem
          key={message.id}
          profileId={message.profileId}
          content={message.content}
        />
      ))}
    </div>
  );
}
