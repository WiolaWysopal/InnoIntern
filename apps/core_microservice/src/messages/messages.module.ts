import { Module } from '@nestjs/common';
import { DbModule } from '@org/db';
import { MessagesController } from './messages.controller';
import { MessagesService } from './messages.service';
import { MessagesRepository } from './repository/messages.repository';

@Module({
  imports: [DbModule],
  controllers: [MessagesController],
  providers: [MessagesService, MessagesRepository],
  exports: [MessagesService],
})
export class MessagesModule {}
