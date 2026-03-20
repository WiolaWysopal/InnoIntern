import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';
import { TChatRequestContext } from '../types/chats.repository.types';

export const ChatCtx = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): TChatRequestContext => {
    const request = ctx.switchToHttp().getRequest();
    const userId = request.headers['x-user-id'];
    const profileId = request.headers['x-profile-id'];

    if (!userId || !profileId) {
      throw new BadRequestException('Missing x-user-id or x-profile-id header');
    }

    return {
      userId: String(userId),
      profileId: String(profileId),
    };
  }
);
