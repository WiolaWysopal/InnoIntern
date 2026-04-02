import { Module } from '@nestjs/common';
import { DbModule } from '@org/db';
import { CommentsController } from './comments.controller';
import { CommentsService } from './comments.service';
import { AuthModule } from '../auth/auth.module';
import { PostAccessHelper } from '../posts/helpers/post-access.helper';
import { PostsRepository } from '../posts/repository/posts.repository';
import { UsersRepository } from '../users/repository/users.repository';
import { NotificationsModule } from '../notifications/notifications.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [DbModule, AuthModule, NotificationsModule, PrismaModule],
  controllers: [CommentsController],
  providers: [
    CommentsService,
    PostAccessHelper,
    PostsRepository,
    UsersRepository,
  ],
})
export class CommentsModule {}
