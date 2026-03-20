import { Injectable } from '@nestjs/common';
import { PrismaService } from '@org/db';
import { randomUUID } from 'crypto';
import { ParticipantRole } from '../enums/participant-role.enum';
import {
  TCreateChatRecordInput,
  TUpdateChatRecordInput,
} from '../types/chats.repository.types';

@Injectable()
export class ChatsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMembership(chatId: string, profileId: string) {
    return this.prisma.chatParticipant.findUnique({
      where: { profileId_chatId: { profileId, chatId } },
      select: {
        id: true,
        leftAt: true,
        role: true,
      },
    });
  }

  async create(data: TCreateChatRecordInput) {
    return this.prisma.chat.create({
      data: {
        id: data.id,
        name: data.name,
        description: data.description,
        type: data.type,
        createdById: data.createdById,
        updatedById: data.updatedById,
        participants: {
          create: data.participantProfileIds.map((profileId) => ({
            id: randomUUID(),
            profileId,
            role:
              profileId === data.adminProfileId
                ? ParticipantRole.ADMIN
                : ParticipantRole.MEMBER,
            createdById: data.createdById,
            updatedById: null,
          })),
        },
      },
      include: {
        participants: true,
        _count: { select: { messages: true, participants: true } },
      },
    });
  }

  async findManyByParticipant(profileId: string) {
    return this.prisma.chat.findMany({
      where: {
        participants: {
          some: {
            profileId,
            leftAt: null,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        participants: true,
        _count: { select: { messages: true, participants: true } },
      },
    });
  }

  async findById(id: string) {
    return this.prisma.chat.findUnique({
      where: { id },
      include: {
        participants: true,
        _count: { select: { messages: true, participants: true } },
      },
    });
  }

  async findBasicById(id: string) {
    return this.prisma.chat.findUnique({
      where: { id },
      select: { id: true },
    });
  }

  async update(id: string, data: TUpdateChatRecordInput) {
    return this.prisma.chat.update({
      where: { id },
      data,
      include: {
        participants: true,
        _count: { select: { messages: true, participants: true } },
      },
    });
  }

  async delete(id: string) {
    return this.prisma.chat.delete({
      where: { id },
    });
  }

  async updateMembershipLeftAt(
    chatId: string,
    profileId: string,
    userId: string
  ) {
    return this.prisma.chatParticipant.update({
      where: { profileId_chatId: { profileId, chatId } },
      data: {
        leftAt: new Date(),
        updatedById: userId,
      },
    });
  }
}
