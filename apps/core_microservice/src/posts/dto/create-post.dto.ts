import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import type { ICreatePostDto } from '@org/shared-dto';

export class CreatePostDto implements ICreatePostDto {
  @ApiProperty({ example: 'Treść posta' })
  @IsString()
  @MinLength(1)
  @MaxLength(10000)
  content!: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isArchived?: boolean;

  @ApiProperty({
    required: false,
    type: [String],
    example: [
      '2b7df6b6-7b5b-4c80-a102-d7a8f8a7a111',
      '1e77b4e9-2b3a-4605-b7b9-3fa0f1f7b222',
    ],
    description: 'IDs of previously uploaded assets to be linked to the post',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  assetIds?: string[];
}
