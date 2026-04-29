const CORE_API = process.env.NEXT_PUBLIC_CORE_API_URL;

export function resolveAssetUrl(path?: string | null) {
  if (!path) return null;
  if (path.startsWith('http')) return path;

  return `${CORE_API}${path.startsWith('/') ? path : `/${path}`}`;
}
