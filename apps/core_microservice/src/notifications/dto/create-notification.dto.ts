import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateNotificationDto {
  @IsString()
  @MaxLength(20)
  type!: string;

  @IsString()
  @MaxLength(255)
  title!: string;

  @IsString()
  message!: string;

  @IsOptional()
  data?: unknown;

  @IsOptional()
  @IsBoolean()
  isRead?: boolean;
}
