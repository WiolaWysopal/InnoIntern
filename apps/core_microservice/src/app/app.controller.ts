import type { Request } from 'express';
import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AppService } from './app.service';
import {
  AccessTokenGuard,
  type CoreUser,
} from '../auth/guards/access-token.guard';

type RequestWithUser = Request & { user?: CoreUser };

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getData() {
    return this.appService.getData();
  }

  @UseGuards(AccessTokenGuard)
  @Get('protected')
  protected(@Req() req: RequestWithUser) {
    return { ok: true, user: req.user };
  }
}
