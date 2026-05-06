'use client';

import { MessageItemProps } from '../../interfaces/message-item-props';

export default function MessageItem({ profileId, content }: MessageItemProps) {
  return (
    <div className="rounded-lg border border-gray-300 p-3">
      <p className="mb-1 text-sm text-gray-500">{profileId}</p>

      <p>{content}</p>
    </div>
  );
}
