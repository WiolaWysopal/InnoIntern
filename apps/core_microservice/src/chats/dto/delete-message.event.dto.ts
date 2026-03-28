import { IsUUID } from 'class-validator';

export class DeleteMessageEventDto {
  @IsUUID()
  messageId!: string;
}
