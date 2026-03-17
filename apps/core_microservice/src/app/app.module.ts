import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DbModule } from '@org/db';
import { HealthService } from '../health/health.service';
import { HealthController } from '../health/health.controller';
import { AuthController } from '../auth/auth.controller';
import { AuthService } from '../auth/auth.service';
import { PostsController } from '../posts/posts.controller';
import { PostsService } from '../posts/posts.service';
import { CommentsController } from '../comments/comments.controller';
import { CommentsService } from '../comments/comments.service';
import { ChatsController } from '../chats/chats.controller';
import { ChatsService } from '../chats/chats.service';
import { NotificationsController } from '../notifications/notifications.controller';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaModule } from '../prisma/prisma.module';
import { MessagesController } from '../messages/messages.controller';
import { MessagesService } from '../messages/messages.service';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [DbModule, PrismaModule, UsersModule],
  controllers: [
    AppController,
    HealthController,
    AuthController,
    PostsController,
    CommentsController,
    ChatsController,
    NotificationsController,
    MessagesController,
  ],
  providers: [
    AppService,
    HealthService,
    AuthService,
    PostsService,
    CommentsService,
    ChatsService,
    NotificationsService,
    MessagesService,
  ],
})
export class AppModule {}
