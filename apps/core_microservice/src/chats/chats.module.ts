import { Module } from '@nestjs/common';
import { DbModule } from '@org/db';
import { ChatsController } from './chats.controller';
import { ChatsService } from './chats.service';
import { ChatsRepository } from './repository/chats.repository';

@Module({
  imports: [DbModule],
  controllers: [ChatsController],
  providers: [ChatsService, ChatsRepository],
})
export class ChatsModule {}
