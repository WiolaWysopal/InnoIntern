import { Module } from '@nestjs/common';
import { DbModule } from '@org/db';
import { ChatsController } from './chats.controller';
import { ChatsService } from './chats.service';

@Module({
  imports: [DbModule],
  controllers: [ChatsController],
  providers: [ChatsService],
})
export class ChatsModule {}
