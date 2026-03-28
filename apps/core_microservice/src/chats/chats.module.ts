import { Module } from '@nestjs/common';
import { DbModule } from '@org/db';
import { ChatsController } from './chats.controller';
import { ChatsService } from './chats.service';
import { ChatsRepository } from './repository/chats.repository';
import { ChatGateway } from './chat.gateway';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [DbModule, AuthModule],
  controllers: [ChatsController],
  providers: [ChatsService, ChatsRepository, ChatGateway],
})
export class ChatsModule {}
