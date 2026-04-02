export type TCreateFollowInput = {
  id: string;
  followerProfileId: string;
  followedProfileId: string;
  accepted: boolean | null;
  createdAt: Date;
  updatedAt: Date;
  createdById: string;
  updatedById: string | null;
};

export type TUpdateFollowInput = {
  accepted?: boolean | null;
  updatedAt?: Date;
  updatedById?: string | null;
};
