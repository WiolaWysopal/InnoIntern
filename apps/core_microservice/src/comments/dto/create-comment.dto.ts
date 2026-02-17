import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateCommentDto {
  @IsString()
  postId!: string;

  @IsOptional()
  @IsString()
  parentCommentId?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(10000)
  content!: string;
}
