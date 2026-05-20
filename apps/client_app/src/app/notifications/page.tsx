'use client';

import { useEffect, useMemo, useState } from 'react';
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
import { NotificationFilter } from '../../enums/notification-filter';
import { INotificationPreferences } from '../../interfaces/notification-preference';
import { APP_ROUTES } from '../../constants/routes';

const DEFAULT_PREFERENCES: INotificationPreferences = {
  mentions: true,
  other: true,
};

export default function NotificationsPage() {
  const { token } = useAuth();
  const router = useRouter();

  const [notifications, setNotifications] = useState<INotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<NotificationFilter>(
    NotificationFilter.ALL
  );
  const [preferences, setPreferences] =
    useState<INotificationPreferences>(DEFAULT_PREFERENCES);

  const refreshNotificationsBadge = () => {
    window.dispatchEvent(new Event('notifications-updated'));
  };

  useEffect(() => {
    const savedPreferences = localStorage.getItem('notification-preferences');

    if (!savedPreferences) return;

    try {
      const parsed = JSON.parse(
        savedPreferences
      ) as Partial<INotificationPreferences>;

      setPreferences({
        mentions: parsed.mentions ?? true,
        other: parsed.other ?? true,
      });
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      'notification-preferences',
      JSON.stringify(preferences)
    );
  }, [preferences]);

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
          filter === NotificationFilter.ALL
            ? undefined
            : filter === NotificationFilter.READ;

        const data = await getNotifications(token, isRead);
        setNotifications(data);
        const unreadNotifications = data.filter(
          (notification) => !notification.isRead
        );

        if (unreadNotifications.length > 0) {
          await Promise.all(
            unreadNotifications.map((notification) =>
              updateNotification(notification.id, { isRead: true }, token)
            )
          );

          setNotifications((prev) =>
            prev.map((notification) => ({
              ...notification,
              isRead: true,
            }))
          );

          refreshNotificationsBadge();
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load updates.');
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
      refreshNotificationsBadge();
    } catch (err) {
      console.error(err);
      setError('Failed to update archive update.');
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
      setError('Failed to delete update.');
    }
  };

  const getNotificationHref = (notification: INotificationItem) => {
    const data = notification.data as
      | {
          postId?: string;
          commentId?: string;
          chatId?: string;
        }
      | null
      | undefined;

    if (notification.type === 'chat_message' && data?.chatId) {
      return `/chats?chatId=${data.chatId}`;
    }

    if (notification.type === 'follow_request') {
      return APP_ROUTES.profileRequests;
    }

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
        refreshNotificationsBadge();
      }
    } catch (err) {
      console.error(err);
    }

    router.push(href);
  };

  const visibleNotifications = useMemo(() => {
    return notifications.filter((notification) => {
      if (notification.type === 'mention' && !preferences.mentions) {
        return false;
      }

      if (notification.type !== 'mention' && !preferences.other) {
        return false;
      }

      return true;
    });
  }, [notifications, preferences]);

  return (
    <ProtectedRoute>
      <main className="page-center">
        <div className="form-card">
          <h1 className="page-title">Updates</h1>

          <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4">
            <h2 className="text-sm font-semibold text-gray-900">
              Update preferences
            </h2>

            <div className="mt-3 space-y-3">
              <label className="flex items-center justify-between gap-3 text-sm text-gray-700">
                <span>Mentions</span>
                <input
                  type="checkbox"
                  checked={preferences.mentions}
                  onChange={(e) =>
                    setPreferences((prev) => ({
                      ...prev,
                      mentions: e.target.checked,
                    }))
                  }
                  className="h-4 w-4"
                />
              </label>

              <label className="flex items-center justify-between gap-3 text-sm text-gray-700">
                <span>Other updates</span>
                <input
                  type="checkbox"
                  checked={preferences.other}
                  onChange={(e) =>
                    setPreferences((prev) => ({
                      ...prev,
                      other: e.target.checked,
                    }))
                  }
                  className="h-4 w-4"
                />
              </label>
            </div>
          </div>

          <div className="mb-4 flex gap-2">
            <button
              type="button"
              onClick={() => setFilter(NotificationFilter.ALL)}
              className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200"
            >
              All
            </button>

            <button
              type="button"
              onClick={() => setFilter(NotificationFilter.UNREAD)}
              className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200"
            >
              Unread
            </button>

            <button
              type="button"
              onClick={() => setFilter(NotificationFilter.READ)}
              className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200"
            >
              Read
            </button>
          </div>

          {isLoading ? <p>Loading updates...</p> : null}
          {error ? <p className="error-text">{error}</p> : null}

          {!isLoading && !error ? (
            <NotificationList
              notifications={visibleNotifications}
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
