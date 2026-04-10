export interface ILoginDto {
  email: string;
  password: string;
}

export interface IRegisterDto {
  email: string;
  password: string;
  username: string;
  birthday: string;
  displayName?: string;
}

export interface IAuthTokensResponse {
  accessToken: string;
  refreshTokenId: string;
}
