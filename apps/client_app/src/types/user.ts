import type { IUpdateProfileDto } from '@org/shared-dto';

export interface UserProfile {
  id: string;
  email: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  bio?: string;
  avatarUrl?: string;
}

export interface UpdateProfileDto extends IUpdateProfileDto {}
