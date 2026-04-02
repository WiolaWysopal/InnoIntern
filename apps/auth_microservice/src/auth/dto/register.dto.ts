import {
  IsEmail,
  IsString,
  IsNotEmpty,
  MinLength,
  MaxLength,
  IsOptional,
  IsDateString,
} from 'class-validator';

export class RegisterDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @MinLength(6)
  @MaxLength(100)
  password!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(50)
  username!: string;

  // wymagane przez Profile.birthday (DateTime @db.Date)
  // format: "YYYY-MM-DD"
  @IsDateString()
  birthday!: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  displayName?: string;
}
