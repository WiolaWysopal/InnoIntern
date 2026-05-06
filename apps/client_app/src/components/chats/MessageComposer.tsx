'use client';

import { useState } from 'react';

export default function MessageComposer() {
  const [message, setMessage] = useState('');

  function handleSend() {
    console.log(message);
    setMessage('');
  }

  return (
    <div className="flex gap-2">
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Write a message..."
        className="flex-1 rounded border border-gray-300 px-3 py-2"
      />

      <button
        onClick={handleSend}
        className="rounded bg-black px-4 py-2 text-white"
      >
        Send
      </button>
    </div>
  );
}
