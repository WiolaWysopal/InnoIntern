import { Module } from '@nestjs/common';
import { DbModule } from '@org/db';
import { CommentsController } from './comments.controller';
import { CommentsService } from './comments.service';
import { AuthModule } from '../auth/auth.module';
import { PostAccessHelper } from '../posts/helpers/post-access.helper';
import { PostsRepository } from '../posts/repository/posts.repository';

@Module({
  imports: [DbModule, AuthModule],
  controllers: [CommentsController],
  providers: [CommentsService, PostAccessHelper, PostsRepository],
})
export class CommentsModule {}
