import { IsString } from 'class-validator';

export class RefreshDto {
  @IsString()
  refreshTokenId!: string;
}