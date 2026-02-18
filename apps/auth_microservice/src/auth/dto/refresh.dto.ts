import { IsUUID } from 'class-validator';

export class RefreshDto {
  @IsUUID()
  refreshTokenId!: string;
}
