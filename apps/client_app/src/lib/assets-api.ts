import { apiClient } from './api-client';

export interface UploadedAsset {
  id: string;
  fileName: string;
  filePath: string;
  fileType: string;
  fileSize: number;
  url?: string;
  orderIndex?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface UploadAssetsResponse {
  items: UploadedAsset[];
  total: number;
}

export async function uploadAssets(
  files: File[],
  token: string
): Promise<UploadAssetsResponse> {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append('files', file);
  });

  const { data } = await apiClient.post<UploadAssetsResponse>(
    '/assets/upload',
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return data;
}
