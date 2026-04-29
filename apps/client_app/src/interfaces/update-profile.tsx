export interface UpdateProfileDto {
  displayName?: string;
  bio?: string | null;
  isPublic?: boolean;
  avatarUrl?: string | null;
}
