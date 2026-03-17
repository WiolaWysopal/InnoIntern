import { Prisma } from '@prisma/client';
import { UpdateNotificationDto } from '../dto/update-notification.dto';

type TMapUpdateNotificationDataParams = {
  dto: UpdateNotificationDto;
  userId: string;
};

export const mapUpdateNotificationDtoToData = ({
  dto,
  userId,
}: TMapUpdateNotificationDataParams): Prisma.NotificationUncheckedUpdateInput => {
  const readAt =
    dto.isRead !== undefined ? (dto.isRead ? new Date() : null) : undefined;

  return {
    ...(dto.type !== undefined ? { type: dto.type } : {}),
    ...(dto.title !== undefined ? { title: dto.title } : {}),
    ...(dto.message !== undefined ? { message: dto.message } : {}),
    ...(dto.data !== undefined
      ? { data: dto.data as Prisma.InputJsonValue }
      : {}),
    ...(dto.isRead !== undefined ? { isRead: dto.isRead } : {}),
    ...(readAt !== undefined ? { readAt } : {}),
    updatedAt: new Date(),
    updatedById: userId,
  };
};
