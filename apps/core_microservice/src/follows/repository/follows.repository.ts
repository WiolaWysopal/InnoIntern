import { Injectable } from '@nestjs/common';
import { PrismaService } from '@org/db';
import {
  TCreateFollowInput,
  TUpdateFollowInput,
} from '../types/follows.repository.types';

@Injectable()
export class FollowsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findProfileById(profileId: string) {
    return this.prisma.profile.findUnique({
      where: { id: profileId },
      select: {
        id: true,
        userId: true,
        username: true,
        displayName: true,
        isPublic: true,
        deleted: true,
      },
    });
  }

  async findFollowByProfiles(
    followerProfileId: string,
    followedProfileId: string
  ) {
    return this.prisma.profileFollow.findUnique({
      where: {
        followerProfileId_followedProfileId: {
          followerProfileId,
          followedProfileId,
        },
      },
    });
  }

  async create(data: TCreateFollowInput) {
    return this.prisma.profileFollow.create({
      data,
      include: {
        followerProfile: true,
        followedProfile: true,
      },
    });
  }

  async deleteByProfiles(followerProfileId: string, followedProfileId: string) {
    return this.prisma.profileFollow.delete({
      where: {
        followerProfileId_followedProfileId: {
          followerProfileId,
          followedProfileId,
        },
      },
    });
  }

  async findById(id: string) {
    return this.prisma.profileFollow.findUnique({
      where: { id },
      include: {
        followerProfile: true,
        followedProfile: true,
      },
    });
  }

  async update(id: string, data: TUpdateFollowInput) {
    return this.prisma.profileFollow.update({
      where: { id },
      data,
      include: {
        followerProfile: true,
        followedProfile: true,
      },
    });
  }

  async findPendingRequestsForProfile(profileId: string) {
    return this.prisma.profileFollow.findMany({
      where: {
        followedProfileId: profileId,
        accepted: null,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        followerProfile: true,
      },
    });
  }

  async findFollowers(profileId: string) {
    return this.prisma.profileFollow.findMany({
      where: {
        followedProfileId: profileId,
        accepted: true,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        followerProfile: true,
      },
    });
  }

  async findFollowing(profileId: string) {
    return this.prisma.profileFollow.findMany({
      where: {
        followerProfileId: profileId,
        accepted: true,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        followedProfile: true,
      },
    });
  }
}
