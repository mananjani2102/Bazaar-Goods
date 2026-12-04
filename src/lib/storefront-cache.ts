import { cacheLife, cacheTag } from 'next/cache';
import { isAppError } from '@/lib/errors';
import { connectToDatabase } from '@/lib/mongodb';
import {
  getCatalogFacets,
  getFeaturedAndNewProducts,
  getProductById,
  getRelatedProducts,
  listProducts,
  type CatalogFacets,
  type FeaturedAndNewProductsResult,
  type PaginatedProductsResult,
} from '@/lib/services/product.service';
import type { ProductQueryInput } from '@/lib/validations/query';
import { Product } from '@/models/Product';
import type { SerializedProduct } from '@/types';

const EMPTY_HOME_DATA: FeaturedAndNewProductsResult = {
  featured: [],
  newArrivals: [],
  categories: [],
};

const EMPTY_FACETS: CatalogFacets = {
  categories: [],
  brands: [],
  minPrice: null,
  maxPrice: null,
};

/**
 * Cached home catalog data (60-second ISR via Cache Components).
 * Falls back to empty collections when MONGODB_URI is unavailable during static build.
 */
export async function getCachedHomeData(
  limit = 8
): Promise<FeaturedAndNewProductsResult> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag('products', 'home');

  if (!process.env.MONGODB_URI) {
    return EMPTY_HOME_DATA;
  }

  try {
    return await getFeaturedAndNewProducts(limit);
  } catch {
    return EMPTY_HOME_DATA;
  }
}

/**
 * Cached catalog category, subcategory, brand, and price facets (60-second ISR).
 */
export async function getCachedCatalogFacets(): Promise<CatalogFacets> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag('products', 'categories');

  if (!process.env.MONGODB_URI) {
    return EMPTY_FACETS;
  }

  try {
    return await getCatalogFacets();
  } catch {
    return EMPTY_FACETS;
  }
}

/**
 * Cached server-side product listing query (60-second ISR keyed by serialized filter arguments).
 */
export async function getCachedProductList(
  query: Partial<ProductQueryInput>
): Promise<PaginatedProductsResult> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag('products');

  return listProducts(query);
}

/**
 * Cached single active product lookup (60-second ISR). Returns null when missing or invalid.
 */
export async function getCachedActiveProductById(
  id: string
): Promise<SerializedProduct | null> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag('products', `product-${id}`);

  try {
    return await getProductById(id);
  } catch (error) {
    if (isAppError(error) && error.statusCode === 404) {
      return null;
    }
    throw error;
  }
}

/**
 * Cached related active products lookup (60-second ISR).
 */
export async function getCachedRelatedProducts(
  productId: string,
  category: string,
  limit = 4
): Promise<SerializedProduct[]> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag('products', `product-${productId}`);

  return getRelatedProducts(productId, category, limit);
}

export interface SitemapProductEntry {
  id: string;
  updatedAt: string;
}

/**
 * Cached active product IDs and timestamps for sitemap generation.
 * Returns an empty array if MongoDB is unavailable during static builds.
 */
export async function getCachedSitemapProducts(): Promise<SitemapProductEntry[]> {
  'use cache';
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
  cacheTag('products');

  if (!process.env.MONGODB_URI) {
    return [];
  }

  try {
    await connectToDatabase();
    const docs = await Product.find({ isActive: true })
      .select('_id updatedAt')
      .sort({ updatedAt: -1 })
      .lean();

    return docs.map((doc) => ({
      id: String(doc._id),
      updatedAt:
        doc.updatedAt instanceof Date
          ? doc.updatedAt.toISOString()
          : new Date(doc.updatedAt).toISOString(),
    }));
  } catch {
    return [];
  }
}
