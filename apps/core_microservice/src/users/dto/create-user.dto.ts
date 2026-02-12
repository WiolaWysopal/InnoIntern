import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsOptional,
  IsString,
  Length,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  // User
  @ApiPropertyOptional({ default: 'User' })
  @IsOptional()
  @IsString()
  @Length(1, 20)
  role?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  disabled?: boolean;

  // Account
  @ApiProperty()
  @IsEmail()
  email!: string;

  @ApiProperty({ description: 'Hashed password string (passwordHash)' })
  @IsString()
  @MinLength(10)
  passwordHash!: string;

  @ApiPropertyOptional({ default: 'local' })
  @IsOptional()
  @IsString()
  @Length(1, 20)
  provider?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(1, 255)
  providerId?: string;

  // Profile
  @ApiProperty()
  @IsString()
  @Length(3, 50)
  username!: string;

  @ApiProperty()
  @IsString()
  @Length(1, 100)
  displayName!: string;

  @ApiProperty({ description: 'YYYY-MM-DD' })
  @IsDateString()
  birthday!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(1, 500)
  avatarUrl?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}
