import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class LogoutDto {
  @ApiProperty({ example: 'c1f3a6d2-3b74-4e0f-b8a5-0b6e7a4f3c2a' })
  @IsUUID()
  refreshTokenId!: string;
}
