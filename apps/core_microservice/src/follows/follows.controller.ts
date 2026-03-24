import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiParam, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AccessTokenGuard, CoreUser } from '../auth/guards/access-token.guard';
import { FollowsService } from './follows.service';

type RequestWithUser = Request & { user?: CoreUser };

@ApiBearerAuth('access-token')
@UseGuards(AccessTokenGuard)
@ApiTags('follows')
@Controller('follows')
export class FollowsController {
  constructor(private readonly followsService: FollowsService) {}

  private getCtx(req: RequestWithUser) {
    const user = req.user;

    if (!user?.userId || !user?.profileId) {
      throw new Error('Missing req.user (AccessTokenGuard required)');
    }

    return {
      userId: user.userId,
      profileId: user.profileId,
    };
  }

  @Get('health')
  health() {
    return this.followsService.health();
  }

  @ApiParam({ name: 'profileId', type: String })
  @Post(':profileId')
  follow(@Param('profileId') profileId: string, @Req() req: RequestWithUser) {
    return this.followsService.follow(profileId, this.getCtx(req));
  }

  @ApiParam({ name: 'profileId', type: String })
  @Delete(':profileId')
  unfollow(@Param('profileId') profileId: string, @Req() req: RequestWithUser) {
    return this.followsService.unfollow(profileId, this.getCtx(req));
  }

  @Get('requests/pending')
  getPendingRequests(@Req() req: RequestWithUser) {
    return this.followsService.getPendingRequests(this.getCtx(req));
  }

  @ApiParam({ name: 'followId', type: String })
  @Post('requests/:followId/accept')
  acceptRequest(
    @Param('followId') followId: string,
    @Req() req: RequestWithUser
  ) {
    return this.followsService.acceptRequest(followId, this.getCtx(req));
  }

  @ApiParam({ name: 'followId', type: String })
  @Post('requests/:followId/reject')
  rejectRequest(
    @Param('followId') followId: string,
    @Req() req: RequestWithUser
  ) {
    return this.followsService.rejectRequest(followId, this.getCtx(req));
  }

  @ApiParam({ name: 'profileId', type: String })
  @Get('followers/:profileId')
  getFollowers(@Param('profileId') profileId: string) {
    return this.followsService.getFollowers(profileId);
  }

  @ApiParam({ name: 'profileId', type: String })
  @Get('following/:profileId')
  getFollowing(@Param('profileId') profileId: string) {
    return this.followsService.getFollowing(profileId);
  }
}
