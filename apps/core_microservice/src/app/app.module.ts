import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DbModule } from '@org/db';
import { HealthService } from '../health/health.service';
import { HealthController } from '../health/health.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersModule } from '../users/users.module';
import { CommentsModule } from '../comments/comments.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { ChatsModule } from '../chats/chats.module';
import { PostsModule } from '../posts/posts.module';
import { MessagesModule } from '../messages/messages.module';
import { AssetsController } from '../assets/assets.controller';
import { AssetsService } from '../assets/assets.service';
import { FollowsModule } from '../follows/follows.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    DbModule,
    PrismaModule,
    AuthModule,
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    UsersModule,
    CommentsModule,
    NotificationsModule,
    ChatsModule,
    PostsModule,
    MessagesModule,
    FollowsModule,
  ],
  controllers: [AppController, HealthController, AssetsController],
  providers: [AppService, HealthService, AssetsService],
})
export class AppModule {}
