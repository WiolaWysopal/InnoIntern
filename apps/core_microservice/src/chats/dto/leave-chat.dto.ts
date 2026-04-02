import { IsUUID } from 'class-validator';

export class LeaveChatEventDto {
  @IsUUID()
  chatId!: string;
}
