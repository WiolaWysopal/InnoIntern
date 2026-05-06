'use client';

import { MessageItem as MessageItemType } from '../../types/message';

interface MessageItemProps {
  message: MessageItemType;
  isOwnMessage: boolean;
}

export default function MessageItem({
  message,
  isOwnMessage,
}: MessageItemProps) {
  return (
    <div
      className={`max-w-2xl rounded-lg border border-gray-300 p-3 ${
        isOwnMessage ? 'ml-auto bg-gray-100' : ''
      }`}
    >
      <p className="mb-1 text-sm text-gray-500">
        {isOwnMessage ? 'You' : message.profileId}
      </p>

      <p>{message.deleted ? 'This message was deleted.' : message.content}</p>

      {message.isEdited && !message.deleted && (
        <p className="mt-1 text-xs text-gray-400">edited</p>
      )}
    </div>
  );
}
