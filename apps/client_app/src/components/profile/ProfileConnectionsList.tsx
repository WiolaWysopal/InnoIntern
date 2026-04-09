'use client';

import { ProfileConnectionsListProps } from '../../interfaces/profile-connections-list-props';

export default function ProfileConnectionsList({
  title,
  items,
  emptyMessage,
}: ProfileConnectionsListProps) {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-900">{title}</h2>

      {!items.length ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-6 text-center text-gray-500">
          {emptyMessage}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <p className="font-semibold text-gray-900">{item.displayName}</p>
              <p className="text-sm text-gray-500">@{item.username}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
