import { AuthProvider, UserRole } from '@prisma/client';

export type CreateUserRecordInput = {
  id: string;
  role: UserRole;
  disabled: boolean;
  updatedAt: Date;
  createdById: string | null;
  updatedById: string | null;
};

export type CreateAccountRecordInput = {
  id: string;
  userId: string;
  email: string;
  passwordHash: string;
  provider: AuthProvider;
  providerId: string | null;
  lastLoginAt: Date | null;
  updatedAt: Date;
  createdById: string;
  updatedById: string | null;
};

export type CreateProfileRecordInput = {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  birthday: Date;
  bio: string | null;
  avatarUrl: string | null;
  isPublic: boolean;
  deleted: boolean;
  updatedAt: Date;
  createdById: string;
  updatedById: string | null;
};

export type UpdateUserRecordInput = {
  role?: UserRole;
  disabled?: boolean;
  updatedAt: Date;
};

export type UpdateAccountRecordInput = {
  email?: string;
  passwordHash?: string;
  provider?: AuthProvider;
  providerId?: string | null;
  updatedAt: Date;
};

export type UpdateProfileRecordInput = {
  username?: string;
  displayName?: string;
  birthday?: Date;
  bio?: string | null;
  avatarUrl?: string | null;
  isPublic?: boolean;
  updatedAt: Date;
};
