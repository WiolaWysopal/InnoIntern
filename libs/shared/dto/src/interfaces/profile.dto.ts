export interface ProfileDto {
  displayName: string;
  bio?: string | null;
  isPublic?: boolean;
  avatarUrl?: string | null;
}
