'use client';

import { INotificationItem } from '../../types/notification';

interface NotificationListProps {
  notifications: INotificationItem[];
  onMarkAsRead: (notificationId: string) => Promise<void>;
  onDelete: (notificationId: string) => Promise<void>;
}

export default function NotificationList({
  notifications,
  onMarkAsRead,
  onDelete,
}: NotificationListProps) {
  if (!notifications.length) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
        No notifications found.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`rounded-xl border p-4 shadow-sm ${
            notification.isRead
              ? 'border-gray-200 bg-white'
              : 'border-blue-200 bg-blue-50'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-gray-900">
                {notification.title}
              </p>
              <p className="mt-1 text-sm text-gray-700">
                {notification.message}
              </p>
              <p className="mt-2 text-xs text-gray-500">
                {new Date(notification.createdAt).toLocaleString()}
              </p>
            </div>

            <div className="flex gap-2">
              {!notification.isRead ? (
                <button
                  type="button"
                  onClick={() => void onMarkAsRead(notification.id)}
                  className="rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800"
                >
                  Mark as read
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => void onDelete(notification.id)}
                className="rounded-md bg-red-100 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-200"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
