import { IsIn, IsString } from 'class-validator';

export class AddParticipantDto {
  @IsString()
  profileId!: string;

  @IsIn(['member', 'admin'])
  role!: string;
}
