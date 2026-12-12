/**
 * Resolves public asset paths so they work both at domain root ("/")
 * and on GitHub Pages project subpaths (e.g. "/Edu_Estetica/").
 */
export function resolveAssetPath(
  assetPath: string,
  baseUrl?: string
): string {
  if (!assetPath) return assetPath;
  if (
    /^(https?:|data:|blob:|\/\/)/i.test(assetPath) ||
    assetPath.startsWith('./') ||
    assetPath.startsWith('../')
  ) {
    return assetPath;
  }

  const rawBase =
    baseUrl !== undefined
      ? baseUrl
      : typeof import.meta !== 'undefined' &&
        (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL
      ? (import.meta as unknown as { env: { BASE_URL: string } }).env.BASE_URL
      : './';

  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const cleanAsset = assetPath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanAsset}`;
}
