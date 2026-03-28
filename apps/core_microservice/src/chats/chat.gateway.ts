import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import {
  ForbiddenException,
  Logger,
  ValidationPipe,
  UsePipes,
} from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { AuthService } from '../auth/auth.service';
import { ChatsService } from './chats.service';
import type { AuthedSocket, SocketUser } from './types/socket.types';
import { MessagesService } from '../messages/messages.service';
import { SendMessageEventDto } from './dto/send-message.event.dto';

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

  async handleConnection(client: AuthedSocket) {
    try {
      const token = this.extractToken(client);

      if (!token) {
        this.logger.warn(`Socket rejected: missing token (${client.id})`);
        client.disconnect();
        return;
      }

      const data = await this.authService.validateAccessToken(token);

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

  @SubscribeMessage('chat:join')
  async handleJoinChat(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: { chatId: string }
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
    @MessageBody() body: { chatId: string }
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
    @MessageBody() body: { chatId: string }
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
    @MessageBody() body: { chatId: string }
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
      throw new ForbiddenException('Unauthenticated socket');
    }

    return client.user;
  }

  private getChatRoom(chatId: string) {
    return `chat:${chatId}`;
  }

  private getUserRoom(userId: string) {
    return `user:${userId}`;
  }

  @SubscribeMessage('message:send')
  async handleSendMessage(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: SendMessageEventDto
  ) {
    const user = this.requireUser(client);

    const message = await this.messagesService.create(body, {
      userId: user.userId,
      profileId: user.profileId,
    });

    const room = this.getChatRoom(body.chatId);

    this.server.to(room).emit('message:created', message);

    return {
      ok: true,
      event: 'message:send',
      message,
    };
  }
}
