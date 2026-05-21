import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import { TCtx } from './types/context.type';
import { MessagesRepository } from './repository/messages.repository';
import { NotificationsRepository } from '../notifications/repository/notifications.repository';

@Injectable()
export class MessagesService {
  constructor(
    private readonly messagesRepository: MessagesRepository,
    private readonly notificationsRepository: NotificationsRepository
  ) {}

  health() {
    return { ok: true, module: 'messages' };
  }

  private async ensureMember(chatId: string, profileId: string) {
    const membership = await this.messagesRepository.findMembership(
      chatId,
      profileId
    );

    if (!membership || membership.leftAt) {
      throw new ForbiddenException('Not a chat participant');
    }

    return membership;
  }

  async create(dto: CreateMessageDto, ctx: TCtx) {
    const now = new Date();

    const chat = await this.messagesRepository.findChatBasicById(dto.chatId);

    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    await this.ensureMember(dto.chatId, ctx.profileId);

    if (dto.replyToMessageId) {
      const replyTo = await this.messagesRepository.findReplyTargetById(
        dto.replyToMessageId
      );

      if (!replyTo) {
        throw new NotFoundException('Reply-to message not found');
      }

      if (replyTo.chatId !== dto.chatId) {
        throw new BadRequestException(
          'Reply-to message must be in the same chat'
        );
      }
    }

    const message = await this.messagesRepository.create({
      id: randomUUID(),
      chatId: dto.chatId,
      profileId: ctx.profileId,
      content: dto.content,
      replyToMessageId: dto.replyToMessageId ?? null,
      assetIds: dto.assetIds ?? [],
      isEdited: false,
      deleted: false,
      createdAt: now,
      updatedAt: now,
      createdById: ctx.userId,
      updatedById: null,
    });
    await this.messagesRepository.bumpChatUpdatedAt(dto.chatId, now);

    const recipients = await this.messagesRepository.findNotificationRecipients(
      dto.chatId,
      ctx.profileId
    );

    const notifications = await Promise.all(
      recipients.map((recipient) =>
        this.notificationsRepository.create({
          id: randomUUID(),
          type: 'chat_message',
          title: 'New message',
          message: message.content || 'You received a new message.',
          data: {
            chatId: dto.chatId,
            messageId: message.id,
          },
          isRead: false,
          readAt: null,
          createdAt: now,
          updatedAt: now,
          createdById: recipient.profile.userId,
          updatedById: null,
        })
      )
    );

    return {
      message,
      notifications,
    };
  }

  async findAll(
    ctx: Pick<TCtx, 'profileId'>,
    query: { chatId: string; includeDeleted?: boolean }
  ) {
    await this.ensureMember(query.chatId, ctx.profileId);

    return this.messagesRepository.findMany(query);
  }

  async findOne(id: string, ctx: Pick<TCtx, 'profileId'>) {
    const message = await this.messagesRepository.findById(id);

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    await this.ensureMember(message.chatId, ctx.profileId);

    if (message.deleted) {
      throw new NotFoundException('Message not found');
    }

    return message;
  }

  async update(id: string, dto: UpdateMessageDto, ctx: TCtx) {
    const existing = await this.messagesRepository.findMessageBasicById(id);

    if (!existing) {
      throw new NotFoundException('Message not found');
    }

    await this.ensureMember(existing.chatId, ctx.profileId);

    if (existing.deleted) {
      throw new BadRequestException('Cannot edit deleted message');
    }

    if (existing.profileId !== ctx.profileId) {
      throw new ForbiddenException('Access denied');
    }

    return this.messagesRepository.update(id, {
      ...(dto.content !== undefined ? { content: dto.content } : {}),
      isEdited: true,
      updatedAt: new Date(),
      updatedById: ctx.userId,
    });
  }

  async remove(id: string, ctx: TCtx) {
    const existing = await this.messagesRepository.findMessageBasicById(id);

    if (!existing) {
      throw new NotFoundException('Message not found');
    }

    await this.ensureMember(existing.chatId, ctx.profileId);

    if (existing.profileId !== ctx.profileId) {
      throw new ForbiddenException('Access denied');
    }

    if (existing.deleted) {
      return { ok: true };
    }

    return this.messagesRepository.update(id, {
      deleted: true,
      content: '',
      updatedAt: new Date(),
      updatedById: ctx.userId,
    });
  }

  async findOneForSocket(id: string, ctx: Pick<TCtx, 'profileId'>) {
    const message = await this.messagesRepository.findById(id);

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    await this.ensureMember(message.chatId, ctx.profileId);

    return message;
  }
}
