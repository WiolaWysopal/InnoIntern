'use client';

import { useState } from 'react';
import { createChat } from '../../lib/chats-api';
import { ChatItem } from '../../types/chat';

interface CreateChatFormProps {
  userId: string;
  profileId: string;
  onChatCreated: (chat: ChatItem) => void;
}

export default function CreateChatForm({
  userId,
  profileId,
  onChatCreated,
}: CreateChatFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [participantProfileIds, setParticipantProfileIds] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName || isCreating) return;

    const participants = participantProfileIds
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean);

    try {
      setIsCreating(true);

      const chat = await createChat(
        {
          name: trimmedName,
          description: description.trim() || undefined,
          type: participants.length > 0 ? 'group' : 'private',
          participantProfileIds: participants,
        },
        userId,
        profileId
      );

      onChatCreated(chat);
      setName('');
      setDescription('');
      setParticipantProfileIds('');
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-2 border-b border-gray-300 p-4"
    >
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Chat name"
        className="w-full rounded border border-gray-300 px-3 py-2"
      />

      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description optional"
        className="w-full rounded border border-gray-300 px-3 py-2"
      />

      <input
        value={participantProfileIds}
        onChange={(e) => setParticipantProfileIds(e.target.value)}
        placeholder="Participant profile IDs, comma separated"
        className="w-full rounded border border-gray-300 px-3 py-2"
      />

      <button
        type="submit"
        disabled={isCreating || !name.trim()}
        className="w-full rounded bg-black px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isCreating ? 'Creating...' : 'Create chat'}
      </button>
    </form>
  );
}
