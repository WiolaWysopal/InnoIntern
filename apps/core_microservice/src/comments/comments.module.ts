import { Module } from '@nestjs/common';
import { DbModule } from '@org/db';
import { CommentsController } from './comments.controller';
import { CommentsService } from './comments.service';

@Module({
  imports: [DbModule],
  controllers: [CommentsController],
  providers: [CommentsService],
})
export class CommentsModule {}
