import { Injectable } from '@nestjs/common';
import { PrismaService } from '@org/db';
import {
  TCreateNotificationRecordInput,
  TFindNotificationsQuery,
  TUpdateNotificationRecordInput,
} from '../types/notifications.repository.types';

@Injectable()
export class NotificationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: TCreateNotificationRecordInput) {
    return this.prisma.notification.create({
      data,
    });
  }

  async findManyByOwner(userId: string, query?: TFindNotificationsQuery) {
    return this.prisma.notification.findMany({
      where: {
        createdById: userId,
        ...(query?.isRead !== undefined ? { isRead: query.isRead } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    return this.prisma.notification.findUnique({
      where: { id },
    });
  }

  async update(id: string, data: TUpdateNotificationRecordInput) {
    return this.prisma.notification.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return this.prisma.notification.delete({
      where: { id },
    });
  }
}
