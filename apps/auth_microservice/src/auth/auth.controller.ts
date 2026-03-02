import { Body, Controller, Post, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { ValidateDto } from './dto/validate.dto';
import { RefreshDto } from './dto/refresh.dto';
import { LogoutDto } from './dto/logout.dto';
import { RegisterDto } from './dto/register.dto';
import { UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import * as authRequestType from '../common/types/auth-request.type';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import type { GoogleUser } from './google.strategy';

@ApiTags('auth')
@Controller('internal/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  me(@Req() req: authRequestType.AuthRequest) {
    return req.user;
  }

  @Get('health')
  health() {
    return {
      ok: true,
      port: process.env.PORT ?? null,
      accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? null,
      refreshTtlDays: process.env.REFRESH_TOKEN_TTL_DAYS ?? null,
      hasAccessSecret: Boolean(process.env.JWT_ACCESS_SECRET),
    };
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('validate')
  validate(@Body() dto: ValidateDto) {
    return this.authService.validate(dto.accessToken);
  }

  @Post('refresh')
  refresh(@Body() dto: RefreshDto) {
    return this.authService.refresh(dto.refreshTokenId);
  }

  @Post('logout')
  logout(@Body() dto: LogoutDto) {
    return this.authService.logout(dto.refreshTokenId);
  }

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  // Google OAuth Endpoints
  @Get('google')
  @UseGuards(GoogleAuthGuard)
  googleLogin() {
    // This handler is empty, because guard is doing redirect to Google
  }

  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  googleCallback(@Req() req: { user: GoogleUser }) {
    return this.authService.googleLogin(req.user);
  }
}
