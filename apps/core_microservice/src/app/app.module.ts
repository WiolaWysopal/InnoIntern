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
import { ChatsController } from '../chats/chats.controller';
import { ChatsService } from '../chats/chats.service';
import { PrismaModule } from '../prisma/prisma.module';
import { MessagesController } from '../messages/messages.controller';
import { MessagesService } from '../messages/messages.service';
import { UsersModule } from '../users/users.module';
import { CommentsModule } from '../comments/comments.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    DbModule,
    PrismaModule,
    UsersModule,
    CommentsModule,
    NotificationsModule,
  ],
  controllers: [
    AppController,
    HealthController,
    AuthController,
    PostsController,
    ChatsController,
    MessagesController,
  ],
  providers: [
    AppService,
    HealthService,
    AuthService,
    PostsService,
    ChatsService,
    MessagesService,
  ],
})
export class AppModule {}
