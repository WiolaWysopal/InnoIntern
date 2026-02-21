import { Injectable, UnauthorizedException } from '@nestjs/common';

export type ValidateResponse = {
  valid: true;
  userId: string;
  profileId: string;
};

type ValidateRequest = { accessToken: string };

@Injectable()
export class AuthService {
  health() {
    return { ok: true, module: 'auth' };
  }

  async validateAccessToken(accessToken: string): Promise<ValidateResponse> {
    try {
      const url = `${process.env.AUTH_SERVICE_URL}/internal/auth/validate`;

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ accessToken } satisfies ValidateRequest),
      });

      if (!res.ok) {
        throw new UnauthorizedException('Invalid access token');
      }

      const data = (await res.json()) as ValidateResponse;
      return data;
    } catch {
      throw new UnauthorizedException('Invalid access token');
    }
  }
}
