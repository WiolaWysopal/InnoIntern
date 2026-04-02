import { IsUUID } from 'class-validator';

export class JoinChatEventDto {
  @IsUUID()
  chatId!: string;
}
