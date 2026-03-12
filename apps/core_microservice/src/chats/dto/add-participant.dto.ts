import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString } from 'class-validator';
import { ParticipantRole } from '../enums/participant-role.enum';

export class AddParticipantDto {
  @ApiProperty()
  @IsString()
  profileId!: string;

  @ApiProperty({ enum: ParticipantRole, enumName: 'ParticipantRole' })
  @IsEnum(ParticipantRole)
  role!: ParticipantRole;
}
