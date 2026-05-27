export interface ICreatePostDto {
  content: string;
  assetIds?: string[];
  isArchived?: boolean;
}

export interface IUpdatePostDto {
  content?: string;
  assetIds?: string[];
  isArchived?: boolean;
}
