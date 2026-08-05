import { apiRequest } from './api-client';
import { INotificationItem } from '../types/notification';
import { env } from './env';

const CORE_API = env.CORE_API_URL;

export async function getNotifications(
  token: string,
  isRead?: boolean
): Promise<INotificationItem[]> {
  const params = new URLSearchParams();

  if (isRead !== undefined) {
    params.set('isRead', String(isRead));
  }

  const query = params.toString();
  const url = query
    ? `${CORE_API}/notifications?${query}`
    : `${CORE_API}/notifications`;

  return apiRequest<INotificationItem[]>(url, {
    token,
  });
}

export async function updateNotification(
  notificationId: string,
  dto: Partial<Pick<INotificationItem, 'isRead'>>,
  token: string
): Promise<INotificationItem> {
  return apiRequest<INotificationItem>(
    `${CORE_API}/notifications/${notificationId}`,
    {
      method: 'PATCH',
      body: dto,
      token,
    }
  );
}

export async function deleteNotification(
  notificationId: string,
  token: string
): Promise<void> {
  await apiRequest(`${CORE_API}/notifications/${notificationId}`, {
    method: 'DELETE',
    token,
  });
}
