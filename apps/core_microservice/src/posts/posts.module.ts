import { Module } from '@nestjs/common';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { AuthModule } from '../auth/auth.module';
import { PostsRepository } from './repository/posts.repository';
import { PostAccessHelper } from './helpers/post-access.helper';
import { UsersModule } from '../users/users.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { RedisModule } from '../redis/redis.module';
import { PostsCacheRepository } from './repository/posts-cache.repository';

@Module({
  imports: [AuthModule, UsersModule, NotificationsModule, RedisModule],
  controllers: [PostsController],
  providers: [
    PostsService,
    PostsRepository,
    PostAccessHelper,
    PostsCacheRepository,
  ],
  exports: [PostsService],
})
export class PostsModule {}
