import {
  ArrayMinSize,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateChatDto {
  @IsString()
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsIn(['private', 'group'])
  type?: string;

  // profileId uczestników (bez creatora; on zostanie dodany automatycznie w przyszłości)
  @IsOptional()
  @ArrayMinSize(1)
  participantProfileIds?: string[];
}
