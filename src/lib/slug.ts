/**
 * Converts a category or subcategory display name into a clean URL slug.
 */
export function toCategorySlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Matches an incoming URL slug segment against real catalog names case-insensitively.
 */
export function matchCategorySlug(
  segment: string,
  candidates: string[]
): string | null {
  let decoded = segment;
  try {
    decoded = decodeURIComponent(segment);
  } catch {
    decoded = segment;
  }

  const normalizedSegment = decoded.trim().toLowerCase();
  const slugifiedSegment = toCategorySlug(decoded);

  for (const candidate of candidates) {
    if (
      candidate.trim().toLowerCase() === normalizedSegment ||
      toCategorySlug(candidate) === slugifiedSegment
    ) {
      return candidate;
    }
  }

  return null;
}
