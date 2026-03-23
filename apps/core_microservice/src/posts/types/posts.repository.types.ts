export type TCreatePostRecordInput = {
  id: string;
  profileId: string;
  content: string;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdById: string;
  updatedById: string | null;
  assetIds?: string[];
};

export type TUpdatePostRecordInput = {
  content?: string;
  isArchived?: boolean;
  updatedAt: Date;
  updatedById: string;
};

export type TFindPostsOptions = {
  includeArchived?: boolean;
};
