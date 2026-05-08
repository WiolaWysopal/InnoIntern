'use client';

import { useState } from 'react';
import { connectChatSocket } from '../../lib/chat-socket';
import { MessageItem as MessageItemType } from '../../types/message';
import { resolveAssetUrl } from '../../utils/resolve-asset-url';

interface MessageItemProps {
  message: MessageItemType;
  isOwnMessage: boolean;
  token: string | null;
  authorName?: string;
}

export default function MessageItem({
  message,
  isOwnMessage,
  token,
  authorName,
}: MessageItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(message.content);

  function handleEdit() {
    if (!token || !editedContent.trim()) return;

    const socket = connectChatSocket(token);

    socket.emit('message:edit', {
      messageId: message.id,
      content: editedContent.trim(),
    });

    setIsEditing(false);
  }

  function handleDelete() {
    if (!token) return;

    const socket = connectChatSocket(token);

    socket.emit('message:delete', {
      messageId: message.id,
    });
  }

  return (
    <div
      className={`max-w-2xl rounded-lg border border-gray-300 p-3 ${
        isOwnMessage ? 'ml-auto bg-gray-100' : ''
      }`}
    >
      <p className="mb-1 text-sm text-gray-500">
        {isOwnMessage ? 'You' : authorName ?? message.profileId}
      </p>

      {isEditing ? (
        <div className="flex gap-2">
          <input
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            className="flex-1 rounded border border-gray-300 px-3 py-2"
          />

          <button
            type="button"
            onClick={handleEdit}
            className="rounded bg-black px-3 py-2 text-sm text-white"
          >
            Save
          </button>

          <button
            type="button"
            onClick={() => {
              setIsEditing(false);
              setEditedContent(message.content);
            }}
            className="rounded border border-gray-300 px-3 py-2 text-sm"
          >
            Cancel
          </button>
        </div>
      ) : (
        <p>{message.deleted ? 'This message was deleted.' : message.content}</p>
      )}

      {message.isEdited && !message.deleted && (
        <p className="mt-1 text-xs text-gray-400">edited</p>
      )}

      {message.assets && message.assets.length > 0 && !message.deleted && (
        <div className="mt-3 flex flex-col gap-2">
          {message.assets.map((asset) => {
            const assetData = asset.asset ?? asset;

            const assetUrl = resolveAssetUrl(
              assetData.url ?? assetData.filePath
            );

            const isImage = assetData.fileType?.startsWith('image/');

            if (!assetUrl) {
              return (
                <span
                  key={asset.id}
                  className="rounded border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600"
                >
                  {assetData.fileName ?? 'Attachment'}
                </span>
              );
            }

            return isImage ? (
              <a
                key={asset.id}
                href={assetUrl}
                target="_blank"
                rel="noreferrer"
              >
                <img
                  src={assetUrl}
                  alt={assetData.fileName ?? 'Attachment'}
                  className="max-h-64 rounded-lg border border-gray-200 object-cover"
                />
              </a>
            ) : (
              <a
                key={asset.id}
                href={assetUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded border border-gray-200 bg-white px-3 py-2 text-sm text-blue-600 underline"
              >
                {assetData.fileName ?? 'Open attachment'}
              </a>
            );
          })}
        </div>
      )}

      {isOwnMessage && !message.deleted && !isEditing && (
        <div className="mt-2 flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="text-gray-500 hover:text-gray-900"
          >
            Edit
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="text-red-500 hover:text-red-700"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
