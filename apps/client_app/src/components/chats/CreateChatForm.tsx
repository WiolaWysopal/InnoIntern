'use client';

import { useEffect, useMemo, useState } from 'react';
import { getUsers, UserDetailsResponse } from '../../lib/profile-api';
import { ChatItem } from '../../types/chat';
import { connectChatSocket } from '../../lib/chat-socket';
import { CreateChatFormProps } from '../../interfaces/create-chat-form-props';

export default function CreateChatForm({
  userId,
  profileId,
  token,
  onChatCreated,
}: CreateChatFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [chatType, setChatType] = useState<'private' | 'group'>('private');
  const [selectedProfileIds, setSelectedProfileIds] = useState<string[]>([]);
  const [users, setUsers] = useState<UserDetailsResponse[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    async function loadUsers() {
      try {
        const data = await getUsers(token);
        setUsers(data);
      } catch {
        setUsers([]);
      }
    }

    loadUsers();
  }, [token]);

  const profiles = useMemo(() => {
    return users
      .flatMap((item) => item.profiles ?? [])
      .filter((profile) => profile.id !== profileId)
      .filter((profile) => !profile.deleted);
  }, [users, profileId]);

  function toggleProfile(profileIdToToggle: string) {
    setSelectedProfileIds((prev) =>
      prev.includes(profileIdToToggle)
        ? prev.filter((id) => id !== profileIdToToggle)
        : [...prev, profileIdToToggle]
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName || isCreating) return;

    try {
      setIsCreating(true);

      const socket = connectChatSocket(token);

      const timeoutId = window.setTimeout(() => {
        setIsCreating(false);
      }, 5000);

      socket.emit(
        'chat:create',
        {
          name: trimmedName,
          description: description.trim() || undefined,
          type: chatType,
          participantProfileIds:
            chatType === 'group' ? selectedProfileIds : undefined,
        },
        (response: { ok: boolean; chat?: ChatItem }) => {
          window.clearTimeout(timeoutId);

          if (response.ok && response.chat) {
            onChatCreated(response.chat);
            setName('');
            setDescription('');
            setChatType('private');
            setSelectedProfileIds([]);
          }

          setIsCreating(false);
        }
      );
    } catch {
      setIsCreating(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 border-b border-gray-300 p-4"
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

      <select
        value={chatType}
        onChange={(e) => {
          setChatType(e.target.value as 'private' | 'group');
          setSelectedProfileIds([]);
        }}
        className="w-full rounded border border-gray-300 px-3 py-2"
      >
        <option value="private">Private chat</option>
        <option value="group">Group chat</option>
      </select>

      {chatType === 'group' && (
        <div className="max-h-40 space-y-2 overflow-y-auto rounded border border-gray-200 p-2">
          {profiles.length === 0 ? (
            <p className="text-sm text-gray-500">No profiles available.</p>
          ) : (
            profiles.map((profile) => (
              <label
                key={profile.id}
                className="flex cursor-pointer items-center gap-2 text-sm"
              >
                <input
                  type="checkbox"
                  checked={selectedProfileIds.includes(profile.id)}
                  onChange={() => toggleProfile(profile.id)}
                />
                <span>
                  {profile.displayName || profile.username} @{profile.username}
                </span>
              </label>
            ))
          )}
        </div>
      )}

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
