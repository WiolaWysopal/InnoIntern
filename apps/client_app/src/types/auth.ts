export interface LoginDto {
  email: string;
  password: string;
}

export interface SignupDto {
  email: string;
  password: string;
  confirmPassword: string;
  username: string;
  birthday: string;
  displayName?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshTokenId: string;
}

export interface AuthUser {
  userId: string;
  profileId: string;
}
