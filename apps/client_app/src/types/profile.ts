export interface ProfileItem {
  id: string;
  username: string;
  displayName: string;
  birthday: string;
  bio?: string | null;
  avatarUrl?: string | null;
  isPublic?: boolean;
  deleted?: boolean;
}

export interface ProfileStats {
  postsCount: number;
  followersCount: number;
  followingCount: number;
}
