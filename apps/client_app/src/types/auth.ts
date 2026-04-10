import type {
  ILoginDto,
  IRegisterDto,
  IAuthTokensResponse,
} from '@org/shared-dto';

export type LoginDto = ILoginDto;

export interface SignupDto extends IRegisterDto {
  confirmPassword: string;
}

export type AuthResponse = IAuthTokensResponse;

export interface AuthUser {
  id: string;
}
