const DEFAULT_SITE_URL = 'http://localhost:3000';

/**
 * Resolves the canonical site URL from AUTH_URL with a safe localhost fallback.
 */
export function getSiteUrl(): string {
  const raw = process.env.AUTH_URL?.trim();
  if (!raw) {
    return DEFAULT_SITE_URL;
  }

  try {
    const parsed = new URL(raw);
    return parsed.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

/**
 * Returns a URL instance suitable for Next.js metadataBase.
 */
export function getMetadataBase(): URL {
  return new URL(getSiteUrl());
}
