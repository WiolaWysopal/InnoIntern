import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { FollowsRepository } from './repository/follows.repository';
import { TFollowsCtx } from './types/follows-context.type';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class FollowsService {
  constructor(
    private readonly followsRepository: FollowsRepository,
    private readonly notificationsService: NotificationsService
  ) {}

  health() {
    return { ok: true, module: 'follows' };
  }

  async follow(targetProfileId: string, ctx: TFollowsCtx) {
    if (targetProfileId === ctx.profileId) {
      throw new BadRequestException('You cannot follow your own profile');
    }

    const targetProfile = await this.followsRepository.findProfileById(
      targetProfileId
    );

    if (!targetProfile || targetProfile.deleted) {
      throw new NotFoundException('Target profile not found');
    }

    const existing = await this.followsRepository.findFollowByProfiles(
      ctx.profileId,
      targetProfileId
    );

    if (existing) {
      throw new BadRequestException('Follow relation already exists');
    }

    const now = new Date();

    const createdFollow = await this.followsRepository.create({
      id: randomUUID(),
      followerProfileId: ctx.profileId,
      followedProfileId: targetProfileId,
      accepted: targetProfile.isPublic ? true : null,
      createdAt: now,
      updatedAt: now,
      createdById: ctx.userId,
      updatedById: null,
    });

    if (!targetProfile.isPublic) {
      await this.notificationsService.create(
        {
          type: 'follow_request',
          title: 'New follow request',
          message: `${createdFollow.followerProfile.username} sent you a follow request`,
          data: {
            followId: createdFollow.id,
            followerProfileId: createdFollow.followerProfileId,
            followerUsername: createdFollow.followerProfile.username,
            followedProfileId: createdFollow.followedProfileId,
          },
        },
        { userId: targetProfile.userId }
      );
    }

    return createdFollow;
  }

  async unfollow(targetProfileId: string, ctx: TFollowsCtx) {
    const existing = await this.followsRepository.findFollowByProfiles(
      ctx.profileId,
      targetProfileId
    );

    if (!existing) {
      throw new NotFoundException('Follow relation not found');
    }

    if (existing.followerProfileId !== ctx.profileId) {
      throw new ForbiddenException('Access denied');
    }

    return this.followsRepository.deleteByProfiles(
      ctx.profileId,
      targetProfileId
    );
  }

  async getPendingRequests(ctx: TFollowsCtx) {
    return this.followsRepository.findPendingRequestsForProfile(ctx.profileId);
  }

  async acceptRequest(followId: string, ctx: TFollowsCtx) {
    const follow = await this.followsRepository.findById(followId);

    if (!follow) {
      throw new NotFoundException('Follow request not found');
    }

    if (follow.followedProfileId !== ctx.profileId) {
      throw new ForbiddenException('Access denied');
    }

    if (follow.accepted === true) {
      throw new BadRequestException('Follow request already accepted');
    }

    const acceptedFollow = await this.followsRepository.update(followId, {
      accepted: true,
      updatedAt: new Date(),
      updatedById: ctx.userId,
    });

    await this.notificationsService.create(
      {
        type: 'follow_accepted',
        title: 'Follow request accepted',
        message: `${acceptedFollow.followedProfile.username} accepted your follow request`,
        data: {
          followId: acceptedFollow.id,
          followerProfileId: acceptedFollow.followerProfileId,
          followedProfileId: acceptedFollow.followedProfileId,
          followedUsername: acceptedFollow.followedProfile.username,
        },
      },
      { userId: acceptedFollow.followerProfile.userId }
    );

    return acceptedFollow;
  }

  async rejectRequest(followId: string, ctx: TFollowsCtx) {
    const follow = await this.followsRepository.findById(followId);

    if (!follow) {
      throw new NotFoundException('Follow request not found');
    }

    if (follow.followedProfileId !== ctx.profileId) {
      throw new ForbiddenException('Access denied');
    }

    return this.followsRepository.deleteByProfiles(
      follow.followerProfileId,
      follow.followedProfileId
    );
  }

  async getFollowers(profileId: string) {
    const profile = await this.followsRepository.findProfileById(profileId);

    if (!profile || profile.deleted) {
      throw new NotFoundException('Profile not found');
    }

    return this.followsRepository.findFollowers(profileId);
  }

  async getFollowing(profileId: string) {
    const profile = await this.followsRepository.findProfileById(profileId);

    if (!profile || profile.deleted) {
      throw new NotFoundException('Profile not found');
    }

    return this.followsRepository.findFollowing(profileId);
  }
}
