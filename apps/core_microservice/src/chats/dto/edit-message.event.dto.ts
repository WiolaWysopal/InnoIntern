import { IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class EditMessageEventDto {
  @IsUUID()
  messageId!: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  content?: string;
}
