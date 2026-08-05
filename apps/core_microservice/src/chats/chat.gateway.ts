import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { Logger, ValidationPipe, UsePipes } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { AuthService } from '../auth/auth.service';
import { ChatsService } from './chats.service';
import type { AuthedSocket, SocketUser } from './types/socket.types';
import { MessagesService } from '../messages/messages.service';
import { SendMessageEventDto } from './dto/send-message.event.dto';
import { EditMessageEventDto } from './dto/edit-message.event.dto';
import { DeleteMessageEventDto } from './dto/delete-message.event.dto';
import { JoinChatEventDto } from './dto/join-chat.dto';
import { LeaveChatEventDto } from './dto/leave-chat.dto';
import { TypingEventDto } from './dto/typing.dto';
import { CreateChatDto } from './dto/create-chat.dto';

@WebSocketGateway({
  cors: {
    origin: true,
    credentials: true,
  },
  namespace: '/chat',
})
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  })
)
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(ChatGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly authService: AuthService,
    private readonly chatsService: ChatsService,
    private readonly messagesService: MessagesService
  ) {}

  private getProfileRoom(profileId: string) {
    return `profile:${profileId}`;
  }

  async handleConnection(client: AuthedSocket) {
    try {
      const token = this.extractToken(client);

      if (!token) {
        this.logger.warn(`Socket rejected: missing token (${client.id})`);
        client.disconnect();
        return;
      }

      const data = await this.authService.validateAccessToken(token);
      await client.join(this.getProfileRoom(data.profileId));

      client.user = {
        userId: data.userId,
        profileId: data.profileId,
      };

      await client.join(this.getUserRoom(data.userId));

      this.logger.log(
        `Socket connected: ${client.id}, userId=${data.userId}, profileId=${data.profileId}`
      );
    } catch {
      this.logger.warn(`Socket auth failed (${client.id})`);
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthedSocket) {
    this.logger.log(`Socket disconnected: ${client.id}`);
  }

  @SubscribeMessage('chat:create')
  async handleCreateChat(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: CreateChatDto
  ) {
    const user = this.requireUser(client);

    const chat = await this.chatsService.create(body, {
      userId: user.userId,
      profileId: user.profileId,
    });

    chat.participants.forEach((participant) => {
      this.server
        .to(this.getProfileRoom(participant.profileId))
        .emit('chat:created', chat);
    });

    return {
      ok: true,
      event: 'chat:create',
      chat,
    };
  }

  @SubscribeMessage('chat:join')
  async handleJoinChat(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: JoinChatEventDto
  ) {
    const user = this.requireUser(client);

    await this.chatsService.findOne(body.chatId, {
      profileId: user.profileId,
    });

    const room = this.getChatRoom(body.chatId);
    await client.join(room);

    this.server.to(room).emit('chat:joined', {
      chatId: body.chatId,
      profileId: user.profileId,
    });

    return {
      ok: true,
      event: 'chat:join',
      chatId: body.chatId,
    };
  }

  @SubscribeMessage('chat:leave')
  async handleLeaveChat(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: LeaveChatEventDto
  ) {
    const user = this.requireUser(client);

    await this.chatsService.findOne(body.chatId, {
      profileId: user.profileId,
    });

    const room = this.getChatRoom(body.chatId);
    await client.leave(room);

    this.server.to(room).emit('chat:left', {
      chatId: body.chatId,
      profileId: user.profileId,
    });

    return {
      ok: true,
      event: 'chat:leave',
      chatId: body.chatId,
    };
  }

  @SubscribeMessage('typing:start')
  async handleTypingStart(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: TypingEventDto
  ) {
    const user = this.requireUser(client);

    await this.chatsService.findOne(body.chatId, {
      profileId: user.profileId,
    });

    const room = this.getChatRoom(body.chatId);

    client.to(room).emit('typing:started', {
      chatId: body.chatId,
      profileId: user.profileId,
    });

    return {
      ok: true,
      event: 'typing:start',
      chatId: body.chatId,
    };
  }

  @SubscribeMessage('typing:stop')
  async handleTypingStop(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: TypingEventDto
  ) {
    const user = this.requireUser(client);

    await this.chatsService.findOne(body.chatId, {
      profileId: user.profileId,
    });

    const room = this.getChatRoom(body.chatId);

    client.to(room).emit('typing:stopped', {
      chatId: body.chatId,
      profileId: user.profileId,
    });

    return {
      ok: true,
      event: 'typing:stop',
      chatId: body.chatId,
    };
  }

  private extractToken(client: Socket): string | null {
    const authToken = client.handshake.auth?.token;

    if (typeof authToken === 'string' && authToken.trim()) {
      return authToken.trim();
    }

    const header = client.handshake.headers.authorization;

    if (typeof header === 'string' && header.startsWith('Bearer ')) {
      const token = header.slice('Bearer '.length).trim();
      if (token) return token;
    }

    return null;
  }

  private requireUser(client: AuthedSocket): SocketUser {
    if (!client.user) {
      throw new WsException('Unauthenticated socket');
    }

    return client.user;
  }

  private getChatRoom(chatId: string) {
    return `chat:${chatId}`;
  }

  private getUserRoom(userId: string) {
    return `user:${userId}`;
  }

  emitNotificationToUser(userId: string, notification: unknown) {
    const room = this.getUserRoom(userId);
    this.server.to(room).emit('notification:new', notification);
  }

  @SubscribeMessage('message:send')
  async handleSendMessage(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: SendMessageEventDto
  ) {
    const user = this.requireUser(client);

    const result = await this.messagesService.create(body, {
      userId: user.userId,
      profileId: user.profileId,
    });

    const room = this.getChatRoom(body.chatId);

    this.server.to(room).emit('message:created', result.message);

    result.notifications.forEach((notification) => {
      this.emitNotificationToUser(notification.createdById, notification);
    });

    return {
      ok: true,
      event: 'message:send',
      message: result.message,
    };
  }
  @SubscribeMessage('message:edit')
  async handleEditMessage(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: EditMessageEventDto
  ) {
    const user = this.requireUser(client);

    const updated = await this.messagesService.update(body.messageId, body, {
      userId: user.userId,
      profileId: user.profileId,
    });

    const room = this.getChatRoom(updated.chatId);

    this.server.to(room).emit('message:updated', updated);

    return {
      ok: true,
      event: 'message:edit',
      message: updated,
    };
  }

  @SubscribeMessage('message:delete')
  async handleDeleteMessage(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: DeleteMessageEventDto
  ) {
    const user = this.requireUser(client);

    const existing = await this.messagesService.findOneForSocket(
      body.messageId,
      {
        profileId: user.profileId,
      }
    );

    await this.messagesService.remove(body.messageId, {
      userId: user.userId,
      profileId: user.profileId,
    });

    const room = this.getChatRoom(existing.chatId);

    this.server.to(room).emit('message:deleted', {
      messageId: body.messageId,
      chatId: existing.chatId,
    });

    return {
      ok: true,
      event: 'message:delete',
      messageId: body.messageId,
      chatId: existing.chatId,
    };
  }
}
