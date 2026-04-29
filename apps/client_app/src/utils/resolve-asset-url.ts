const CORE_API = process.env.NEXT_PUBLIC_CORE_API_URL;

export function resolveAssetUrl(path?: string | null) {
  if (!path) return null;

  if (path.startsWith('http')) return path;

  const cleanedPath = path.replace('/app', '');

  return `${CORE_API}${
    cleanedPath.startsWith('/') ? cleanedPath : `/${cleanedPath}`
  }`;
}
