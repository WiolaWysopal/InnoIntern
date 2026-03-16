import {
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateCommentDto {
  @IsUUID()
  postId!: string;

  @IsOptional()
  @IsUUID()
  parentCommentId?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(10000)
  content!: string;
}
