import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DbModule } from '@org/db';
import { HealthService } from '../health/health.service';
import { HealthController } from '../health/health.controller';
import { AuthController } from '../auth/auth.controller';
import { AuthService } from '../auth/auth.service';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersModule } from '../users/users.module';
import { CommentsModule } from '../comments/comments.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { ChatsModule } from '../chats/chats.module';
import { PostsModule } from '../posts/posts.module';
import { MessagesModule } from '../messages/messages.module';

@Module({
  imports: [
    DbModule,
    PrismaModule,
    UsersModule,
    CommentsModule,
    NotificationsModule,
    ChatsModule,
    PostsModule,
    MessagesModule,
  ],
  controllers: [AppController, HealthController, AuthController],
  providers: [AppService, HealthService, AuthService],
})
export class AppModule {}
