import { Prisma } from '@prisma/client';

export type TCreateNotificationRecordInput = {
  id: string;
  type: string;
  title: string;
  message: string;
  data?: Prisma.InputJsonValue;
  isRead: boolean;
  readAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  createdById: string;
  updatedById: string | null;
};

export type TUpdateNotificationRecordInput =
  Prisma.NotificationUncheckedUpdateInput;

export type TFindNotificationsQuery = {
  isRead?: boolean;
};
