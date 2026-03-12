import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DbModule } from '@org/db';
import { HealthService } from '../health/health.service';
import { HealthController } from '../health/health.controller';
import { AuthController } from '../auth/auth.controller';
import { AuthService } from '../auth/auth.service';
import { UsersController } from '../users/users.controller';
import { UsersService } from '../users/users.service';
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
import { AssetsController } from '../assets/assets.controller';
import { AssetsService } from '../assets/assets.service';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

@Module({
  imports: [DbModule, PrismaModule, ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),],
  controllers: [
    AppController,
    HealthController,
    AuthController,
    UsersController,
    PostsController,
    CommentsController,
    ChatsController,
    NotificationsController,
    MessagesController,
    AssetsController
  ],
  providers: [
    AppService,
    HealthService,
    AuthService,
    UsersService,
    PostsService,
    CommentsService,
    ChatsService,
    NotificationsService,
    MessagesService,
    AssetsService
  ],
})
export class AppModule {}
