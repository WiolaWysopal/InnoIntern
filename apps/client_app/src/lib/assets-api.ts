import { env } from './env';

const CORE_API = env.CORE_API_URL;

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

  const res = await fetch(`${CORE_API}/assets/upload`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message || 'Failed to upload files.');
  }

  return data;
}
