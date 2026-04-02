import { Module } from '@nestjs/common';
import { DbModule } from '@org/db';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { NotificationsRepository } from './repository/notifications.repository';
import { AuthModule } from '../auth/auth.module';
import { ChatsModule } from '../chats/chats.module';

@Module({
  imports: [DbModule, AuthModule, ChatsModule],
  controllers: [NotificationsController],
  providers: [NotificationsService, NotificationsRepository],
  exports: [NotificationsService],
})
export class NotificationsModule {}
