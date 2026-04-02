'use client';

import { FormEvent, useState } from 'react';
import { useAuth } from '../../context/auth-context';
import { uploadAssets, UploadedAsset } from '../../lib/assets-api';

interface CreatePostFormProps {
  onSubmit: (content: string, assetIds?: string[]) => Promise<void>;
}

export default function CreatePostForm({ onSubmit }: CreatePostFormProps) {
  const { token } = useAuth();

  const [content, setContent] = useState('');
  const [uploadedAssets, setUploadedAssets] = useState<UploadedAsset[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);

    if (!selectedFiles.length) return;
    if (!token) {
      setError('You must be logged in to upload files.');
      return;
    }

    try {
      setIsUploading(true);
      setError(null);

      const response = await uploadAssets(selectedFiles, token);

      setUploadedAssets((prev) => [...prev, ...response.items]);
    } catch (err) {
      console.error(err);
      setError('Failed to upload files.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedContent = content.trim();

    if (!trimmedContent) {
      setError('Post content is required.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      await onSubmit(
        trimmedContent,
        uploadedAssets.map((asset) => asset.id)
      );

      setContent('');
      setUploadedAssets([]);
    } catch (err) {
      console.error(err);
      setError('Failed to create post.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
    >
      <h2 className="mb-3 text-lg font-semibold text-gray-900">Create post</h2>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="What’s on your mind?"
        rows={4}
        className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-gray-500"
      />

      <div className="mt-4">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Upload images or videos
        </label>
        <input
          type="file"
          multiple
          accept="image/*,video/*"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-700"
        />
      </div>

      {isUploading && (
        <p className="mt-3 text-sm text-gray-500">Uploading files...</p>
      )}

      {uploadedAssets.length > 0 && (
        <div className="mt-4 rounded-lg border border-gray-200 p-3">
          <p className="mb-2 text-sm font-medium text-gray-800">
            Uploaded files:
          </p>
          <ul className="space-y-1 text-sm text-gray-600">
            {uploadedAssets.map((asset) => (
              <li key={asset.id}>{asset.fileName}</li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting || isUploading}
          className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Publishing...' : 'Publish'}
        </button>
      </div>
    </form>
  );
}
