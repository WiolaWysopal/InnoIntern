import { Injectable } from '@nestjs/common';
import { PrismaService } from '@org/db';
import {
  TCreateMessageRecordInput,
  TFindMessagesQuery,
  TUpdateMessageRecordInput,
} from '../types/messages.repository.types';
import { randomUUID } from 'crypto';

@Injectable()
export class MessagesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMembership(chatId: string, profileId: string) {
    return this.prisma.chatParticipant.findUnique({
      where: { profileId_chatId: { profileId, chatId } },
      select: {
        id: true,
        leftAt: true,
      },
    });
  }

  async findChatBasicById(id: string) {
    return this.prisma.chat.findUnique({
      where: { id },
      select: {
        id: true,
      },
    });
  }

  async findMessageBasicById(id: string) {
    return this.prisma.message.findUnique({
      where: { id },
      select: {
        id: true,
        chatId: true,
        profileId: true,
        deleted: true,
      },
    });
  }

  async findReplyTargetById(id: string) {
    return this.prisma.message.findUnique({
      where: { id },
      select: {
        id: true,
        chatId: true,
        deleted: true,
      },
    });
  }

  async create(data: TCreateMessageRecordInput) {
    const { assetIds = [], ...messageData } = data;

    return this.prisma.message.create({
      data: {
        ...messageData,
        assets: assetIds.length
          ? {
              create: assetIds.map((assetId, index) => ({
                id: randomUUID(),
                assetId,
                orderIndex: index,
                createdAt: data.createdAt,
                updatedAt: data.updatedAt,
                createdById: data.createdById,
                updatedById: data.updatedById,
              })),
            }
          : undefined,
      },
      include: {
        assets: {
          include: {
            asset: true,
          },
        },
        replies: false,
      },
    });
  }

  async bumpChatUpdatedAt(chatId: string, updatedAt: Date) {
    return this.prisma.chat.update({
      where: { id: chatId },
      data: { updatedAt },
    });
  }

  async findMany(query: TFindMessagesQuery) {
    return this.prisma.message.findMany({
      where: {
        chatId: query.chatId,
        ...(query.includeDeleted ? {} : { deleted: false }),
      },
      orderBy: { createdAt: 'asc' },
      include: {
        assets: {
          include: {
            asset: true,
          },
        },
        replies: false,
      },
    });
  }

  async findById(id: string) {
    return this.prisma.message.findUnique({
      where: { id },
      include: {
        assets: {
          include: {
            asset: true,
          },
        },
        replies: false,
      },
    });
  }

  async update(id: string, data: TUpdateMessageRecordInput) {
    return this.prisma.message.update({
      where: { id },
      data,
      include: {
        assets: {
          include: {
            asset: true,
          },
        },
        replies: false,
      },
    });
  }

  async findNotificationRecipients(chatId: string, senderProfileId: string) {
    return this.prisma.chatParticipant.findMany({
      where: {
        chatId,
        leftAt: null,
        profileId: {
          not: senderProfileId,
        },
      },
      select: {
        profileId: true,
        profile: {
          select: {
            userId: true,
            username: true,
            displayName: true,
          },
        },
      },
    });
  }
}
