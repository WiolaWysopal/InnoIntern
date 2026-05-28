export interface ResolvedAssetItem {
  id: string;
  filePath?: string;
  fileType?: string;
  fileName?: string;
}

export type ResolvedPostAsset = {
  id: string;
  filePath?: string;
  fileType?: string;
  fileName?: string;
  asset?: ResolvedAssetItem;
};
