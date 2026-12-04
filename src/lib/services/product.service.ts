import mongoose, { type QueryFilter, type SortOrder, type Types } from 'mongoose';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  isValidObjectId,
} from '@/lib/errors';
import { connectToDatabase } from '@/lib/mongodb';
import { formatZodFieldErrors } from '@/lib/validations/auth';
import {
  productCreateSchema,
  productPatchSchema,
  productUpdateSchema,
  type ProductCreateInput,
  type ProductPatchInput,
  type ProductUpdateInput,
} from '@/lib/validations/product';
import {
  productQuerySchema,
  type ProductQueryInput,
  type ProductSortOption,
} from '@/lib/validations/query';
import { Order, Product, type IProduct } from '@/models';
import type { ProductVariant, SerializedProduct } from '@/types';

export interface ProductLeanRecord {
  _id: Types.ObjectId | string;
  sourceId?: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: ProductVariant[];
  rating: number;
  numReviews: number;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface PaginatedProductsResult {
  items: SerializedProduct[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CatalogSubCategoryFacet {
  name: string;
  count: number;
}

export interface CatalogCategoryFacet {
  name: string;
  count: number;
  subCategories: CatalogSubCategoryFacet[];
}

export interface CatalogFacets {
  categories: CatalogCategoryFacet[];
  brands: string[];
  minPrice: number | null;
  maxPrice: number | null;
}

export interface FeaturedAndNewProductsResult {
  featured: SerializedProduct[];
  newArrivals: SerializedProduct[];
  categories: CatalogCategoryFacet[];
}

export interface DeleteProductResult {
  deleted: true;
  softDeleted: boolean;
}

const SORT_STAGE_MAP: Record<ProductSortOption, Record<string, SortOrder>> = {
  newest: { createdAt: -1, _id: -1 },
  price_asc: { price: 1, createdAt: -1, _id: -1 },
  price_desc: { price: -1, createdAt: -1, _id: -1 },
  rating: { rating: -1, numReviews: -1, createdAt: -1, _id: -1 },
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toExactCaseInsensitiveRegex(value: string): RegExp {
  return new RegExp(`^${escapeRegex(value)}$`, 'i');
}

function toIsoString(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : String(value);
}

function isDuplicateKeyError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  return 'code' in error && (error as { code?: unknown }).code === 11000;
}

/**
 * Converts a lean Mongoose product document into a plain JSON-safe DTO.
 */
export function serializeProduct(doc: ProductLeanRecord): SerializedProduct {
  return {
    id: String(doc._id),
    ...(doc.sourceId ? { sourceId: doc.sourceId } : {}),
    name: doc.name,
    description: doc.description,
    price: doc.price,
    stock: doc.stock,
    category: doc.category,
    subCategory: doc.subCategory,
    brand: doc.brand,
    images: Array.isArray(doc.images) ? [...doc.images] : [],
    variants: Array.isArray(doc.variants)
      ? doc.variants.map((variant) => ({
          name: variant.name,
          options: Array.isArray(variant.options) ? [...variant.options] : [],
        }))
      : [],
    rating: typeof doc.rating === 'number' ? doc.rating : 0,
    numReviews: typeof doc.numReviews === 'number' ? doc.numReviews : 0,
    isActive: Boolean(doc.isActive),
    createdAt: toIsoString(doc.createdAt),
    updatedAt: toIsoString(doc.updatedAt),
  };
}

interface SubCategoryAggregateRow {
  _id: {
    category: string;
    subCategory: string;
  };
  count: number;
}

interface FacetAggregateOutput {
  subCategories: SubCategoryAggregateRow[];
  brands: Array<{ _id: string }>;
  priceStats: Array<{ minPrice: number; maxPrice: number }>;
}

function buildCategoryFacets(
  rows: SubCategoryAggregateRow[]
): CatalogCategoryFacet[] {
  const categoryMap = new Map<string, CatalogCategoryFacet>();

  for (const row of rows) {
    const categoryName = row._id?.category;
    const subCategoryName = row._id?.subCategory;
    if (!categoryName || !subCategoryName) {
      continue;
    }

    const existing = categoryMap.get(categoryName);
    if (existing) {
      existing.count += row.count;
      existing.subCategories.push({
        name: subCategoryName,
        count: row.count,
      });
    } else {
      categoryMap.set(categoryName, {
        name: categoryName,
        count: row.count,
        subCategories: [{ name: subCategoryName, count: row.count }],
      });
    }
  }

  return Array.from(categoryMap.values())
    .map((category) => ({
      ...category,
      subCategories: [...category.subCategories].sort((a, b) =>
        a.name.localeCompare(b.name)
      ),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

async function getActiveCategoryFacets(): Promise<CatalogCategoryFacet[]> {
  const rows = await Product.aggregate<SubCategoryAggregateRow>([
    { $match: { isActive: true } },
    {
      $group: {
        _id: {
          category: '$category',
          subCategory: '$subCategory',
        },
        count: { $sum: 1 },
      },
    },
  ]);

  return buildCategoryFacets(rows);
}

/**
 * Lists products with server-side filtering, sorting, and pagination.
 */
export async function listProducts(
  filters: Partial<ProductQueryInput> = {},
  options?: { includeInactive?: boolean }
): Promise<PaginatedProductsResult> {
  const parsed = productQuerySchema.safeParse(filters);
  if (!parsed.success) {
    throw BadRequestError(
      'Invalid product filter parameters.',
      formatZodFieldErrors(parsed.error)
    );
  }

  const {
    search,
    category,
    subCategory,
    brand,
    minPrice,
    maxPrice,
    sort,
    page,
    limit,
  } = parsed.data;

  const query: QueryFilter<IProduct> = {};

  if (!options?.includeInactive) {
    query.isActive = true;
  }

  if (category) {
    query.category = toExactCaseInsensitiveRegex(category);
  }

  if (subCategory) {
    query.subCategory = toExactCaseInsensitiveRegex(subCategory);
  }

  if (brand) {
    query.brand = toExactCaseInsensitiveRegex(brand);
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceCondition: { $gte?: number; $lte?: number } = {};
    if (minPrice !== undefined) {
      priceCondition.$gte = minPrice;
    }
    if (maxPrice !== undefined) {
      priceCondition.$lte = maxPrice;
    }
    query.price = priceCondition;
  }

  if (search) {
    const searchRegex = new RegExp(escapeRegex(search), 'i');
    query.$or = [
      { name: searchRegex },
      { brand: searchRegex },
      { category: searchRegex },
      { subCategory: searchRegex },
      { description: searchRegex },
    ];
  }

  await connectToDatabase();

  const skip = (page - 1) * limit;
  const sortStage = SORT_STAGE_MAP[sort];

  const [docs, total] = await Promise.all([
    Product.find(query).sort(sortStage).skip(skip).limit(limit).lean(),
    Product.countDocuments(query),
  ]);

  return {
    items: docs.map(serializeProduct),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

/**
 * Fetches a single product by ID, throwing NotFoundError if invalid or absent.
 */
export async function getProductById(
  id: string,
  options?: { includeInactive?: boolean }
): Promise<SerializedProduct> {
  if (!isValidObjectId(id)) {
    throw NotFoundError('Product not found.');
  }

  await connectToDatabase();

  const filter: QueryFilter<IProduct> = options?.includeInactive
    ? { _id: id }
    : { _id: id, isActive: true };

  const product = await Product.findOne(filter).lean();
  if (!product) {
    throw NotFoundError('Product not found.');
  }

  return serializeProduct(product);
}

/**
 * Fetches active products matching a list of IDs, preserving the requested order.
 */
export async function getActiveProductsByIds(
  ids: string[]
): Promise<SerializedProduct[]> {
  const uniqueValidIds: string[] = [];
  const seen = new Set<string>();

  for (const rawId of ids) {
    const trimmed = typeof rawId === 'string' ? rawId.trim() : '';
    if (!trimmed || seen.has(trimmed) || !isValidObjectId(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    uniqueValidIds.push(trimmed);
    if (uniqueValidIds.length >= 100) {
      break;
    }
  }

  if (uniqueValidIds.length === 0) {
    return [];
  }

  await connectToDatabase();

  const docs = await Product.find({
    _id: {
      $in: uniqueValidIds.map((id) => new mongoose.Types.ObjectId(id)),
    },
    isActive: true,
  }).lean();

  const byId = new Map(docs.map((doc) => [String(doc._id), serializeProduct(doc)]));

  const ordered: SerializedProduct[] = [];
  for (const id of uniqueValidIds) {
    const item = byId.get(id);
    if (item) {
      ordered.push(item);
    }
  }

  return ordered;
}

/**
 * Aggregates active catalog categories, subcategories, brands, and price bounds.
 */
export async function getCatalogFacets(): Promise<CatalogFacets> {
  await connectToDatabase();

  const [facetResult] = await Product.aggregate<FacetAggregateOutput>([
    { $match: { isActive: true } },
    {
      $facet: {
        subCategories: [
          {
            $group: {
              _id: {
                category: '$category',
                subCategory: '$subCategory',
              },
              count: { $sum: 1 },
            },
          },
        ],
        brands: [
          { $group: { _id: '$brand' } },
          { $sort: { _id: 1 } },
        ],
        priceStats: [
          {
            $group: {
              _id: null,
              minPrice: { $min: '$price' },
              maxPrice: { $max: '$price' },
            },
          },
        ],
      },
    },
  ]);

  if (!facetResult) {
    return {
      categories: [],
      brands: [],
      minPrice: null,
      maxPrice: null,
    };
  }

  const priceStats = facetResult.priceStats[0];

  return {
    categories: buildCategoryFacets(facetResult.subCategories),
    brands: facetResult.brands
      .map((row) => row._id)
      .filter((name): name is string => Boolean(name)),
    minPrice:
      typeof priceStats?.minPrice === 'number' ? priceStats.minPrice : null,
    maxPrice:
      typeof priceStats?.maxPrice === 'number' ? priceStats.maxPrice : null,
  };
}

/**
 * Fetches featured products, newest arrivals, and active category counts for the storefront home page.
 */
export async function getFeaturedAndNewProducts(
  limit = 8
): Promise<FeaturedAndNewProductsResult> {
  const safeLimit = Math.min(24, Math.max(1, Math.floor(limit)));
  await connectToDatabase();

  const [featuredDocs, newArrivalDocs, categories] = await Promise.all([
    Product.find({ isActive: true })
      .sort({ rating: -1, numReviews: -1, createdAt: -1, _id: -1 })
      .limit(safeLimit)
      .lean(),
    Product.find({ isActive: true })
      .sort({ createdAt: -1, _id: -1 })
      .limit(safeLimit)
      .lean(),
    getActiveCategoryFacets(),
  ]);

  return {
    featured: featuredDocs.map(serializeProduct),
    newArrivals: newArrivalDocs.map(serializeProduct),
    categories,
  };
}

/**
 * Fetches active products in the same category excluding the current product.
 */
export async function getRelatedProducts(
  productId: string,
  category: string,
  limit = 4
): Promise<SerializedProduct[]> {
  if (!isValidObjectId(productId) || !category.trim()) {
    return [];
  }

  const safeLimit = Math.min(20, Math.max(1, Math.floor(limit)));
  await connectToDatabase();

  const docs = await Product.find({
    _id: { $ne: new mongoose.Types.ObjectId(productId) },
    isActive: true,
    category: toExactCaseInsensitiveRegex(category.trim()),
  })
    .sort({ rating: -1, numReviews: -1, createdAt: -1 })
    .limit(safeLimit)
    .lean();

  return docs.map(serializeProduct);
}

/**
 * Validates and creates a new product document.
 */
export async function createProduct(
  input: ProductCreateInput | unknown
): Promise<SerializedProduct> {
  const parsed = productCreateSchema.safeParse(input);
  if (!parsed.success) {
    throw BadRequestError(
      'Please fix the highlighted product fields.',
      formatZodFieldErrors(parsed.error)
    );
  }

  await connectToDatabase();

  try {
    const created = await Product.create(parsed.data);
    return serializeProduct(created.toObject());
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw ConflictError('A product with this identifier already exists.');
    }
    throw error;
  }
}

/**
 * Validates and updates a product (partial by default; full replacement when partial is false).
 */
export async function updateProduct(
  id: string,
  input: ProductUpdateInput | ProductPatchInput | unknown,
  options?: { partial?: boolean }
): Promise<SerializedProduct> {
  if (!isValidObjectId(id)) {
    throw NotFoundError('Product not found.');
  }

  const schema =
    options?.partial === false ? productUpdateSchema : productPatchSchema;
  const parsed = schema.safeParse(input);

  if (!parsed.success) {
    throw BadRequestError(
      'Please fix the highlighted product fields.',
      formatZodFieldErrors(parsed.error)
    );
  }

  if (Object.keys(parsed.data).length === 0) {
    throw BadRequestError('At least one product field must be provided.');
  }

  await connectToDatabase();

  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: parsed.data },
    { returnDocument: 'after', runValidators: true }
  ).lean();

  if (!updated) {
    throw NotFoundError('Product not found.');
  }

  return serializeProduct(updated);
}

/**
 * Deletes a product, soft-deleting when referenced by any order so order history stays intact.
 */
export async function deleteProduct(id: string): Promise<DeleteProductResult> {
  if (!isValidObjectId(id)) {
    throw NotFoundError('Product not found.');
  }

  await connectToDatabase();

  const existing = await Product.findById(id).select('_id').lean();
  if (!existing) {
    throw NotFoundError('Product not found.');
  }

  const hasOrderReference = await Order.exists({ 'items.product': id });
  if (hasOrderReference) {
    await Product.updateOne({ _id: id }, { $set: { isActive: false } });
    return { deleted: true, softDeleted: true };
  }

  await Product.deleteOne({ _id: id });
  return { deleted: true, softDeleted: false };
}
