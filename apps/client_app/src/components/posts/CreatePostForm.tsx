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
      setError('You must be logged in to upload archive files.');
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
      setError('Archive entry content is required.');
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
      setError('Failed to create archive entry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
    >
      <h2 className="mb-4 text-lg font-bold text-stone-900">
        Add archive entry
      </h2>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Share a note, source reference, composition detail, or musical discovery..."
        rows={4}
        className="w-full resize-none rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-gray-400 focus:bg-white"
      />

      <div className="mt-4 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-4">
        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Upload files
        </label>

        <input
          type="file"
          multiple
          accept="image/*,video/*,.pdf,.txt,.csv,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-600 file:mr-4 file:rounded-full file:border-0 file:bg-gray-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-gray-800"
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
          className="rounded-full bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Publishing entry...' : 'Publish entry'}
        </button>
      </div>
    </form>
  );
}
