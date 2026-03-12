import { BadRequestException } from '@nestjs/common';
import { extname } from 'path';
import { randomUUID } from 'crypto';

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

export function validateAssetMimeType(mimeType: string) {
  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    throw new BadRequestException(
      `Unsupported file type: ${mimeType}. Allowed: jpeg, png, webp, mp4, webm, mov`
    );
  }
}

export function resolveAssetKind(mimeType: string): 'image' | 'video' {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';

  throw new BadRequestException(`Unsupported file type: ${mimeType}`);
}

export function buildStoredFileName(originalName: string) {
  const ext = extname(originalName || '').toLowerCase();
  return `${randomUUID()}${ext}`;
}
