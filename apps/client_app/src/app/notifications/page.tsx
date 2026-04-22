'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '../../components/layout/protected-route';
import { useAuth } from '../../hooks/use-auth';
import NotificationList from '../../components/notifications/NotificationList';
import {
  deleteNotification,
  getNotifications,
  updateNotification,
} from '../../lib/notifications-api';
import { INotificationItem } from '../../types/notification';

export default function NotificationsPage() {
  const { token } = useAuth();
  const router = useRouter();

  const [notifications, setNotifications] = useState<INotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'read' | 'unread'>('all');

  useEffect(() => {
    async function fetchNotifications() {
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        setError('');
        setIsLoading(true);

        const isRead =
          filter === 'all' ? undefined : filter === 'read' ? true : false;

        const data = await getNotifications(token, isRead);
        setNotifications(data);
      } catch (err) {
        console.error(err);
        setError('Failed to load notifications.');
      } finally {
        setIsLoading(false);
      }
    }

    fetchNotifications();
  }, [token, filter]);

  const handleMarkAsRead = async (notificationId: string) => {
    if (!token) return;

    try {
      const updated = await updateNotification(
        notificationId,
        { isRead: true },
        token
      );

      setNotifications((prev) =>
        prev.map((notification) =>
          notification.id === notificationId ? updated : notification
        )
      );
    } catch (err) {
      console.error(err);
      setError('Failed to update notification.');
    }
  };

  const handleDelete = async (notificationId: string) => {
    if (!token) return;

    try {
      await deleteNotification(notificationId, token);

      setNotifications((prev) =>
        prev.filter((notification) => notification.id !== notificationId)
      );
    } catch (err) {
      console.error(err);
      setError('Failed to delete notification.');
    }
  };

  const getNotificationHref = (notification: INotificationItem) => {
    const data = notification.data as
      | { postId?: string; commentId?: string }
      | null
      | undefined;

    if (data?.postId && data?.commentId) {
      return `/feed?postId=${data.postId}&commentId=${data.commentId}`;
    }

    if (data?.postId) {
      return `/feed?postId=${data.postId}`;
    }

    return null;
  };

  const handleOpenNotification = async (notification: INotificationItem) => {
    const href = getNotificationHref(notification);
    if (!href) return;

    try {
      if (token && !notification.isRead) {
        const updated = await updateNotification(
          notification.id,
          { isRead: true },
          token
        );

        setNotifications((prev) =>
          prev.map((item) => (item.id === notification.id ? updated : item))
        );
      }
    } catch (err) {
      console.error(err);
    }

    router.push(href);
  };

  return (
    <ProtectedRoute>
      <main className="page-center">
        <div className="form-card">
          <h1 className="page-title">Notifications</h1>

          <div className="mb-4 flex gap-2">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200"
            >
              All
            </button>

            <button
              type="button"
              onClick={() => setFilter('unread')}
              className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200"
            >
              Unread
            </button>

            <button
              type="button"
              onClick={() => setFilter('read')}
              className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200"
            >
              Read
            </button>
          </div>

          {isLoading ? <p>Loading notifications...</p> : null}
          {error ? <p className="error-text">{error}</p> : null}

          {!isLoading && !error ? (
            <NotificationList
              notifications={notifications}
              onMarkAsRead={handleMarkAsRead}
              onDelete={handleDelete}
              onOpen={handleOpenNotification}
              getHref={getNotificationHref}
            />
          ) : null}
        </div>
      </main>
    </ProtectedRoute>
  );
}
