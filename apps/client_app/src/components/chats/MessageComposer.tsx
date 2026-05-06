'use client';

import { useRef, useState } from 'react';
import { createMessage } from '../../lib/messages-api';
import { connectChatSocket } from '../../lib/lib/chat-socket';
import { MessageItem } from '../../types/message';
import { uploadAssets } from '../../lib/assets-api';

interface MessageComposerProps {
  chatId: string;
  userId: string;
  profileId: string;
  token: string | null;
  onMessageCreated: (message: MessageItem) => void;
}

export default function MessageComposer({
  chatId,
  userId,
  profileId,
  token,
  onMessageCreated,
}: MessageComposerProps) {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  function handleTyping(value: string) {
    setMessage(value);

    if (!token) return;

    const socket = connectChatSocket(token);

    socket.emit('typing:start', { chatId });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing:stop', { chatId });
    }, 1000);
  }

  async function handleSend() {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || isSending) return;

    try {
      setIsSending(true);

      if (token) {
        const socket = connectChatSocket(token);

        let assetIds: string[] = [];

        if (selectedFiles.length > 0 && token) {
          const uploaded = await uploadAssets(selectedFiles, token);

          assetIds = uploaded.items.map((item) => item.id);
        }

        socket.emit(
          'message:send',
          {
            chatId,
            content: trimmedMessage,
            assetIds,
          },
          (response: { ok: boolean; message?: MessageItem }) => {
            if (response.ok && response.message) {
              onMessageCreated(response.message);
            }
          }
        );
      } else {
        const createdMessage = await createMessage(
          {
            chatId,
            content: trimmedMessage,
          },
          userId,
          profileId
        );

        onMessageCreated(createdMessage);
      }
      if (token) {
        connectChatSocket(token).emit('typing:stop', { chatId });
      }
      setMessage('');
      setSelectedFiles([]);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex gap-2">
      <input
        type="text"
        value={message}
        onChange={(e) => handleTyping(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            handleSend();
          }
        }}
        placeholder="Write a message..."
        className="flex-1 rounded border border-gray-300 px-3 py-2"
      />

      <input
        type="file"
        multiple
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          setSelectedFiles(files);
        }}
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
