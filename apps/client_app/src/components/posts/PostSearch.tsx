'use client';

import { FormEvent, useState } from 'react';

interface PostSearchProps {
  onSearch: (query: string) => void;
  onClear: () => void;
}

export default function PostSearch({ onSearch, onClear }: PostSearchProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const trimmed = query.trim();

    if (!trimmed) return;

    onSearch(trimmed);
  };

  const handleClear = () => {
    setQuery('');
    onClear();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 flex flex-col gap-3 sm:flex-row"
    >
      <input
        type="text"
        placeholder="Search archive entries..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-gray-500"
      />

      <div className="flex gap-2">
        <button
          type="submit"
          className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Search
        </button>

        <button
          type="button"
          onClick={handleClear}
          className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium hover:bg-gray-200"
        >
          Clear
        </button>
      </div>
    </form>
  );
}
