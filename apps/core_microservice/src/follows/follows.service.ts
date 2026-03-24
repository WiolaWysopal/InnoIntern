import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { FollowsRepository } from './repository/follows.repository';
import { TFollowsCtx } from './types/follows-context.type';

@Injectable()
export class FollowsService {
  constructor(private readonly followsRepository: FollowsRepository) {}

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

    return this.followsRepository.create({
      id: randomUUID(),
      followerProfileId: ctx.profileId,
      followedProfileId: targetProfileId,
      accepted: targetProfile.isPublic ? true : null,
      createdAt: now,
      updatedAt: now,
      createdById: ctx.userId,
      updatedById: null,
    });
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

    return this.followsRepository.update(followId, {
      accepted: true,
      updatedAt: new Date(),
      updatedById: ctx.userId,
    });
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
