import React from 'react';

export function renderMentions(text: string): React.ReactNode[] {
  const parts = text.split(/(@[a-zA-Z0-9_]+)/g);

  return parts.map((part, index) => {
    if (/^@[a-zA-Z0-9_]+$/.test(part)) {
      return (
        <span key={index} style={{ color: '#2563eb', fontWeight: 600 }}>
          {part}
        </span>
      );
    }

    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}
