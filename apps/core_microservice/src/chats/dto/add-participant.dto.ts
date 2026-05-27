import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString } from 'class-validator';
import { ParticipantRole } from '@org/shared-dto';

export class AddParticipantDto {
  @ApiProperty()
  @IsString()
  profileId!: string;

  @ApiProperty({ enum: ParticipantRole, enumName: 'ParticipantRole' })
  @IsEnum(ParticipantRole)
  role!: ParticipantRole;
}
