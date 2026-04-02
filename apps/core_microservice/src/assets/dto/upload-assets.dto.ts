import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UploadAssetsDto {
  @ApiPropertyOptional({
    description: 'Optional folder/category hint',
    example: 'posts',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  folder?: string;
}
