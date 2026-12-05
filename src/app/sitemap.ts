import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site-url';
import { toCategorySlug } from '@/lib/slug';
import {
  getCachedCatalogFacets,
  getCachedSitemapProducts,
} from '@/lib/storefront-cache';

const STATIC_PUBLIC_ROUTES: ReadonlyArray<{
  path: string;
  changeFrequency: NonNullable<
    MetadataRoute.Sitemap[number]['changeFrequency']
  >;
  priority: number;
}> = [
  { path: '', changeFrequency: 'daily', priority: 1 },
  { path: '/products', changeFrequency: 'daily', priority: 0.9 },
  { path: '/categories', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/privacy', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/terms', changeFrequency: 'yearly', priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();

  const entries: MetadataRoute.Sitemap = STATIC_PUBLIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  try {
    const [facets, products] = await Promise.all([
      getCachedCatalogFacets(),
      getCachedSitemapProducts(),
    ]);

    for (const category of facets.categories) {
      const categorySlug = toCategorySlug(category.name);
      entries.push({
        url: `${baseUrl}/categories/${categorySlug}`,
        changeFrequency: 'weekly',
        priority: 0.7,
      });

      for (const subCategory of category.subCategories) {
        const subSlug = toCategorySlug(subCategory.name);
        entries.push({
          url: `${baseUrl}/categories/${categorySlug}/${subSlug}`,
          changeFrequency: 'weekly',
          priority: 0.6,
        });
      }
    }

    for (const product of products) {
      entries.push({
        url: `${baseUrl}/products/${product.id}`,
        lastModified: product.updatedAt,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }
  } catch {
    // Return static entries if catalog lookup fails during build without DB.
  }

  return entries;
}
