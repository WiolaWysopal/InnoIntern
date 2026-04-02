import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';

export const ProfileId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    const profileId = request.headers['x-profile-id'];

    if (!profileId) {
      throw new BadRequestException('Missing x-profile-id header');
    }

    return String(profileId);
  }
);
