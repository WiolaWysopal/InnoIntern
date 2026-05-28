import { env } from '../lib/env';

const CORE_API = env.CORE_API_URL;

export function resolveAssetUrl(path?: string | null) {
  if (!path) return null;

  if (path.startsWith('http')) return path;

  const cleanedPath = path.replace('/app', '');

  return `${CORE_API}${
    cleanedPath.startsWith('/') ? cleanedPath : `/${cleanedPath}`
  }`;
}
