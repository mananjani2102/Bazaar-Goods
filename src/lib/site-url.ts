const DEFAULT_SITE_URL = 'http://localhost:3000';

function toOrigin(raw: string | undefined): string | null {
  const value = raw?.trim();
  if (!value) {
    return null;
  }

  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

/**
 * Resolves the canonical site URL from AUTH_URL, falling back to the
 * Netlify-provided production URL, then to localhost for local development.
 */
export function getSiteUrl(): string {
  return (
    toOrigin(process.env.AUTH_URL) ??
    toOrigin(process.env.URL) ??
    DEFAULT_SITE_URL
  );
}

/**
 * Returns a URL instance suitable for Next.js metadataBase.
 */
export function getMetadataBase(): URL {
  return new URL(getSiteUrl());
}
