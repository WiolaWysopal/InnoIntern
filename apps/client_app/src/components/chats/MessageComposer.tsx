'use client';

import { useState } from 'react';
import { createMessage } from '../../lib/messages-api';

interface MessageComposerProps {
  chatId: string;
  userId: string;
  profileId: string;
}

export default function MessageComposer({
  chatId,
  userId,
  profileId,
}: MessageComposerProps) {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  async function handleSend() {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || isSending) return;

    try {
      setIsSending(true);

      await createMessage(
        {
          chatId,
          content: trimmedMessage,
        },
        userId,
        profileId
      );

      setMessage('');
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex gap-2">
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            handleSend();
          }
        }}
        placeholder="Write a message..."
        className="flex-1 rounded border border-gray-300 px-3 py-2"
      />

      <button
        onClick={handleSend}
        disabled={isSending || !message.trim()}
        className="rounded bg-black px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSending ? 'Sending...' : 'Send'}
      </button>
    </div>
  );
}
