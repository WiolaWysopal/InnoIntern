import type {
  ILoginDto,
  IRegisterDto,
  IAuthTokensResponse,
} from '@org/shared-dto';

export interface LoginDto extends ILoginDto {}

export interface SignupDto extends IRegisterDto {
  confirmPassword: string;
}

export interface AuthResponse extends IAuthTokensResponse {}

export interface AuthUser {
  id: string;
}
