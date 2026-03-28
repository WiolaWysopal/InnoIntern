import { IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class SendMessageEventDto {
  @IsUUID()
  chatId!: string;

  @IsString()
  @MinLength(1)
  content!: string;

  @IsOptional()
  @IsUUID()
  replyToMessageId?: string;
}
