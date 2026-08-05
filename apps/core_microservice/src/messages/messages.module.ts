import { Module } from '@nestjs/common';
import { DbModule } from '@org/db';
import { MessagesController } from './messages.controller';
import { MessagesService } from './messages.service';
import { MessagesRepository } from './repository/messages.repository';
import { NotificationsRepository } from '../notifications/repository/notifications.repository';

@Module({
  imports: [DbModule],
  controllers: [MessagesController],
  providers: [MessagesService, MessagesRepository, NotificationsRepository],
  exports: [MessagesService],
})
export class MessagesModule {}
