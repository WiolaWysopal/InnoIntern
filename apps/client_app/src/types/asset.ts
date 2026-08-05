export interface PostAsset {
  id: string;
  fileName: string;
  filePath: string;
  fileType: string;
  fileSize: number;
  orderIndex?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type UpdatePostAssetDto = Partial<
  Omit<PostAsset, 'id' | 'createdAt' | 'updatedAt'>
>;
