'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImageIcon, ImagePlus, Layers, Plus, Trash2 } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { ProductImage } from '@/components/ui/ProductImage';
import { Textarea } from '@/components/ui/Textarea';
import { cn } from '@/lib/cn';
import {
  productCreateSchema,
  type ProductCreateFormValues,
  type ProductCreateInput,
} from '@/lib/validations/product';
import type { ActionResult, SerializedProduct } from '@/types';

export interface ProductFormProps {
  mode: 'create' | 'edit';
  initialProduct?: SerializedProduct;
  action: (input: ProductCreateInput) => Promise<ActionResult<{ id: string }>>;
  existingCategories?: string[];
}

const SCALAR_PRODUCT_FIELDS = new Set<keyof ProductCreateFormValues>([
  'name',
  'brand',
  'category',
  'subCategory',
  'price',
  'stock',
  'description',
  'isActive',
]);

function isScalarProductField(
  field: string
): field is keyof ProductCreateFormValues {
  return SCALAR_PRODUCT_FIELDS.has(field as keyof ProductCreateFormValues);
}

function isNextRedirectError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const digest =
    'digest' in error && typeof error.digest === 'string' ? error.digest : '';
  return (
    digest.startsWith('NEXT_REDIRECT;') ||
    (error instanceof Error && error.message === 'NEXT_REDIRECT')
  );
}

function isPreviewableImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.startsWith('/images/')) {
    return (
      trimmed.length > '/images/'.length &&
      !trimmed.includes('..') &&
      !/\s/.test(trimmed)
    );
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function parseVariantOptions(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function readArrayRootMessage(fieldError: unknown): string | undefined {
  if (!fieldError || typeof fieldError !== 'object') {
    return undefined;
  }
  if (
    'message' in fieldError &&
    typeof fieldError.message === 'string' &&
    fieldError.message.trim().length > 0
  ) {
    return fieldError.message;
  }
  if (
    'root' in fieldError &&
    fieldError.root &&
    typeof fieldError.root === 'object' &&
    'message' in fieldError.root &&
    typeof fieldError.root.message === 'string' &&
    fieldError.root.message.trim().length > 0
  ) {
    return fieldError.root.message;
  }
  return undefined;
}

function readVariantOptionsError(variantError: unknown): string | undefined {
  if (!variantError || typeof variantError !== 'object') {
    return undefined;
  }
  const optionsErr =
    'options' in variantError ? variantError.options : undefined;
  if (!optionsErr) {
    return undefined;
  }

  const rootMessage = readArrayRootMessage(optionsErr);
  if (rootMessage) {
    return rootMessage;
  }

  if (Array.isArray(optionsErr)) {
    for (const entry of optionsErr) {
      if (
        entry &&
        typeof entry === 'object' &&
        'message' in entry &&
        typeof entry.message === 'string'
      ) {
        return entry.message;
      }
    }
  }

  return undefined;
}

export function ProductForm({
  mode,
  initialProduct,
  action,
  existingCategories = [],
}: ProductFormProps) {
  const router = useRouter();
  const categoryDatalistId = React.useId();
  const descriptionId = React.useId();
  const priceId = React.useId();
  const priceErrorId = `${priceId}-error`;
  const isActiveId = React.useId();
  const isActiveHintId = `${isActiveId}-hint`;
  const isActiveErrorId = `${isActiveId}-error`;
  const [serverError, setServerError] = React.useState<string | undefined>();
  const [isRedirecting, setIsRedirecting] = React.useState(false);
  const submitLockRef = React.useRef(false);

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<ProductCreateFormValues, unknown, ProductCreateInput>({
    resolver: zodResolver(productCreateSchema),
    defaultValues: initialProduct
      ? {
          name: initialProduct.name,
          brand: initialProduct.brand,
          category: initialProduct.category,
          subCategory: initialProduct.subCategory,
          price: initialProduct.price,
          stock: initialProduct.stock,
          description: initialProduct.description,
          images: initialProduct.images,
          variants: initialProduct.variants,
          isActive: initialProduct.isActive,
        }
      : {
          name: '',
          brand: '',
          category: '',
          subCategory: '',
          description: '',
          images: [],
          variants: [],
          isActive: true,
        },
  });

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({
    control,
    name: 'variants',
  });

  const [variantOptionsDrafts, setVariantOptionsDrafts] = React.useState<
    Record<string, string>
  >({});

  const watchedImages = useWatch({ control, name: 'images' });
  const watchedName = useWatch({ control, name: 'name' });
  const watchedDescription = useWatch({ control, name: 'description' });
  const images = watchedImages ?? [];
  const productName = watchedName || 'Product';
  const descriptionLength = (watchedDescription ?? '').trim().length;
  const isBusy = isSubmitting || isRedirecting;

  const imagesRootError = readArrayRootMessage(errors.images);
  const variantsRootError = readArrayRootMessage(errors.variants);

  function handleAddImage() {
    if (isBusy || images.length >= 10) {
      return;
    }
    setValue('images', [...images, ''], {
      shouldDirty: true,
      shouldValidate: false,
    });
  }

  function handleImageChange(index: number, nextValue: string) {
    const nextImages = images.map((item, idx) =>
      idx === index ? nextValue : item
    );
    setValue('images', nextImages, {
      shouldDirty: true,
      shouldValidate: isSubmitted,
    });
  }

  function handleRemoveImage(index: number) {
    const nextImages = images.filter((_, idx) => idx !== index);
    setValue('images', nextImages, {
      shouldDirty: true,
      shouldValidate: isSubmitted,
    });
  }

  function handleAddVariant() {
    if (isBusy || variantFields.length >= 10) {
      return;
    }
    appendVariant({ name: '', options: [] });
  }

  function handleRemoveVariant(index: number, fieldId: string) {
    removeVariant(index);
    setVariantOptionsDrafts((prev) => {
      const next = { ...prev };
      delete next[fieldId];
      return next;
    });
  }

  async function onSubmit(values: ProductCreateInput) {
    if (submitLockRef.current) {
      return;
    }

    submitLockRef.current = true;
    setServerError(undefined);

    try {
      const result = await action(values);

      if (result && !result.success) {
        submitLockRef.current = false;

        if (result.fieldErrors) {
          for (const [field, messages] of Object.entries(result.fieldErrors)) {
            if (messages.length === 0) continue;
            if (isScalarProductField(field)) {
              setError(field, { type: 'server', message: messages[0] });
            } else if (field === 'images') {
              setError('images', { type: 'server', message: messages[0] });
            } else if (field === 'variants') {
              setError('variants', { type: 'server', message: messages[0] });
            }
          }
        }

        setServerError(result.message);
        return;
      }

      setIsRedirecting(true);
      router.push('/admin/products');
      router.refresh();
    } catch (error) {
      if (isNextRedirectError(error)) {
        setIsRedirecting(true);
        return;
      }

      submitLockRef.current = false;
      setServerError(
        mode === 'create'
          ? 'Unable to create product right now. Please try again.'
          : 'Unable to update product right now. Please try again.'
      );
    }
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLockRef.current) {
      return;
    }
    void handleSubmit(onSubmit)(event);
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      aria-label={mode === 'create' ? 'Add product form' : 'Edit product form'}
    >
      {serverError ? (
        <Alert
          variant="error"
          title={
            mode === 'create'
              ? 'Unable to create product'
              : 'Unable to update product'
          }
          className="mt-5"
        >
          {serverError}
        </Alert>
      ) : null}

      <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section
            aria-labelledby="basic-info-heading"
            className="space-y-4 rounded-lg border border-slate-200 bg-white p-5"
          >
            <div className="border-b border-slate-200 pb-3">
              <h2
                id="basic-info-heading"
                className="text-sm font-semibold text-slate-900"
              >
                Basic Information
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Product title, brand, and detailed customer-facing description.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                containerClassName="sm:col-span-2"
                label="Product name"
                type="text"
                autoComplete="off"
                placeholder="e.g. Wireless On-Ear Headphones"
                required
                disabled={isBusy}
                error={errors.name?.message}
                {...register('name')}
              />

              <Input
                label="Brand"
                type="text"
                placeholder="e.g. boAt"
                required
                disabled={isBusy}
                error={errors.brand?.message}
                {...register('brand')}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor={descriptionId} required>
                  Description
                </Label>
                <span
                  className={cn(
                    'text-xs tabular-nums',
                    descriptionLength > 0 && descriptionLength < 10
                      ? 'font-medium text-amber-700'
                      : 'text-slate-500'
                  )}
                >
                  {descriptionLength} / 4000
                </span>
              </div>
              <Textarea
                id={descriptionId}
                rows={5}
                placeholder="Describe key materials, dimensions, or technical specifications."
                hint="Minimum 10 characters. Plain, accurate specifications help shoppers decide."
                required
                disabled={isBusy}
                error={errors.description?.message}
                {...register('description')}
              />
            </div>
          </section>

          <section
            aria-labelledby="media-heading"
            className="rounded-lg border border-slate-200 bg-white p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2.5">
                <ImagePlus
                  className="h-4 w-4 shrink-0 text-slate-500"
                  aria-hidden="true"
                />
                <div>
                  <h2
                    id="media-heading"
                    className="text-sm font-semibold text-slate-900"
                  >
                    Media (Image URLs)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Use /images/... paths or https:// URLs (up to 10).
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddImage}
                disabled={isBusy || images.length >= 10}
                className="border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add image URL</span>
              </Button>
            </div>

            {imagesRootError ? (
              <p
                role="alert"
                className="mt-3 text-xs font-medium text-[#9B2226]"
              >
                {imagesRootError}
              </p>
            ) : null}

            {images.length === 0 ? (
              <div className="mt-4 rounded-md border border-dashed border-slate-300 bg-slate-50/70 px-4 py-5 text-xs text-slate-600">
                No image URLs added.
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {images.map((imageUrl, index) => {
                  const inputId = `product-image-${index}`;
                  const errorId = `${inputId}-error`;
                  const rowError = errors.images?.[index]?.message;
                  const trimmedPreview = imageUrl.trim();
                  const canPreview = isPreviewableImageUrl(trimmedPreview);

                  return (
                    <div
                      key={inputId}
                      className="flex items-start gap-3 rounded-md border border-slate-200 bg-slate-50/60 p-3"
                    >
                      {canPreview ? (
                        <div className="h-10 w-10 shrink-0">
                          <ProductImage
                            src={trimmedPreview}
                            alt={`${productName} preview ${index + 1}`}
                            name={productName}
                            className="h-10 w-10 rounded-md border-slate-200"
                            sizes="40px"
                          />
                        </div>
                      ) : (
                        <div
                          aria-label="No valid image preview"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-100 text-slate-400"
                        >
                          <ImageIcon className="h-4 w-4" aria-hidden="true" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <label htmlFor={inputId} className="sr-only">
                          Image URL {index + 1}
                        </label>
                        <input
                          id={inputId}
                          type="text"
                          value={imageUrl}
                          onChange={(event) =>
                            handleImageChange(index, event.target.value)
                          }
                          placeholder="/images/product.jpg or https://example.com/image.jpg"
                          disabled={isBusy}
                          aria-invalid={rowError ? true : undefined}
                          aria-describedby={rowError ? errorId : undefined}
                          className={cn(
                            'block h-10 w-full rounded-md border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500',
                            rowError
                              ? 'border-[#9B2226] focus:border-[#9B2226] focus:ring-[#9B2226]/20'
                              : 'border-slate-300 focus:border-[#0F172A] focus:ring-[#0F172A]/15'
                          )}
                        />
                        {rowError ? (
                          <p
                            id={errorId}
                            role="alert"
                            className="text-xs font-medium text-[#9B2226]"
                          >
                            {rowError}
                          </p>
                        ) : null}
                      </div>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRemoveImage(index)}
                        aria-label={`Remove image ${index + 1}`}
                        title={`Remove image ${index + 1}`}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors duration-150 hover:border-[#F0C4C6] hover:bg-[#FCEEEE] hover:text-[#9B2226] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <p className="mt-3 text-xs text-slate-600">
              Leave empty to show the editorial studio placeholder on the
              storefront.
            </p>
          </section>

          <section
            aria-labelledby="variants-heading"
            className="rounded-lg border border-slate-200 bg-white p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2.5">
                <Layers
                  className="h-4 w-4 shrink-0 text-slate-500"
                  aria-hidden="true"
                />
                <div>
                  <h2
                    id="variants-heading"
                    className="text-sm font-semibold text-slate-900"
                  >
                    Variants
                  </h2>
                  <p className="text-xs text-slate-500">
                    Optional option groups such as Color or Size with
                    comma-separated values.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddVariant}
                disabled={isBusy || variantFields.length >= 10}
                className="border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add variant option</span>
              </Button>
            </div>

            {variantsRootError ? (
              <p
                role="alert"
                className="mt-3 text-xs font-medium text-[#9B2226]"
              >
                {variantsRootError}
              </p>
            ) : null}

            {variantFields.length === 0 ? (
              <div className="mt-4 rounded-md border border-dashed border-slate-300 bg-slate-50/70 px-4 py-5 text-xs text-slate-600">
                No variant groups configured. Customers will order this product
                as a single standard option.
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {variantFields.map((field, index) => {
                  const nameError = errors.variants?.[index]?.name?.message;
                  const optionsError = readVariantOptionsError(
                    errors.variants?.[index]
                  );
                  const rawOptionsText =
                    variantOptionsDrafts[field.id] ??
                    (Array.isArray(field.options)
                      ? field.options.join(', ')
                      : '');

                  return (
                    <div
                      key={field.id}
                      className="grid grid-cols-1 gap-3 rounded-md border border-slate-200 bg-slate-50/60 p-3 md:grid-cols-12 md:items-start"
                    >
                      <div className="md:col-span-4">
                        <Input
                          label={`Variant ${index + 1} name`}
                          type="text"
                          placeholder="e.g. Color"
                          required
                          disabled={isBusy}
                          error={nameError}
                          {...register(`variants.${index}.name`)}
                        />
                      </div>

                      <div className="md:col-span-6">
                        <Input
                          id={`variant-options-${field.id}`}
                          label="Options (comma-separated)"
                          type="text"
                          placeholder="e.g. Black, Silver, Blue"
                          required
                          disabled={isBusy}
                          value={rawOptionsText}
                          onChange={(event) => {
                            const nextText = event.target.value;
                            setVariantOptionsDrafts((prev) => ({
                              ...prev,
                              [field.id]: nextText,
                            }));
                            setValue(
                              `variants.${index}.options`,
                              parseVariantOptions(nextText),
                              {
                                shouldDirty: true,
                                shouldValidate: isSubmitted,
                              }
                            );
                          }}
                          error={optionsError}
                        />
                      </div>

                      <div className="md:col-span-2 md:pt-[26px]">
                        <Button
                          type="button"
                          variant="outline"
                          size="md"
                          disabled={isBusy}
                          onClick={() => handleRemoveVariant(index, field.id)}
                          aria-label={`Remove variant ${index + 1}`}
                          className="w-full border-slate-200 bg-white text-slate-700 hover:border-[#F0C4C6] hover:bg-[#FCEEEE] hover:text-[#9B2226]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-20 lg:col-span-4">
          <section
            aria-labelledby="pricing-inventory-heading"
            className="space-y-4 rounded-lg border border-slate-200 bg-white p-5"
          >
            <div className="border-b border-slate-200 pb-3">
              <h2
                id="pricing-inventory-heading"
                className="text-sm font-semibold text-slate-900"
              >
                Pricing &amp; Inventory
              </h2>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={priceId} required>
                Price
              </Label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm font-medium text-slate-500"
                >
                  ₹
                </span>
                <input
                  id={priceId}
                  type="number"
                  min={0}
                  step="any"
                  inputMode="decimal"
                  placeholder="0"
                  required
                  disabled={isBusy}
                  aria-invalid={errors.price ? true : undefined}
                  aria-describedby={errors.price ? priceErrorId : undefined}
                  className={cn(
                    'block h-10 w-full rounded-md border bg-white pl-7 pr-3 text-sm font-medium text-slate-900 tabular-nums placeholder:text-slate-400 transition-colors duration-150 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500',
                    errors.price
                      ? 'border-[#9B2226] focus:border-[#9B2226] focus:ring-[#9B2226]/20'
                      : 'border-slate-300 focus:border-[#0F172A] focus:ring-[#0F172A]/15'
                  )}
                  {...register('price', { valueAsNumber: true })}
                />
              </div>
              {errors.price?.message ? (
                <p
                  id={priceErrorId}
                  role="alert"
                  className="text-xs font-medium text-[#9B2226]"
                >
                  {errors.price.message}
                </p>
              ) : null}
            </div>

            <Input
              label="Stock"
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              placeholder="0"
              hint="Whole number of units currently available."
              required
              disabled={isBusy}
              className="tabular-nums"
              error={errors.stock?.message}
              {...register('stock', { valueAsNumber: true })}
            />
          </section>

          <section
            aria-labelledby="organization-visibility-heading"
            className="space-y-4 rounded-lg border border-slate-200 bg-white p-5"
          >
            <div className="border-b border-slate-200 pb-3">
              <h2
                id="organization-visibility-heading"
                className="text-sm font-semibold text-slate-900"
              >
                Organization &amp; Visibility
              </h2>
            </div>

            <div>
              <Input
                label="Category"
                type="text"
                list={
                  existingCategories.length > 0 ? categoryDatalistId : undefined
                }
                placeholder="e.g. Electronics"
                required
                disabled={isBusy}
                error={errors.category?.message}
                {...register('category')}
              />
              {existingCategories.length > 0 ? (
                <datalist id={categoryDatalistId}>
                  {existingCategories.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              ) : null}
            </div>

            <Input
              label="Subcategory"
              type="text"
              placeholder="e.g. Audio"
              required
              disabled={isBusy}
              error={errors.subCategory?.message}
              {...register('subCategory')}
            />

            <div className="space-y-1.5">
              <span className="block text-[13px] font-medium leading-5 text-slate-900">
                Visibility
              </span>
              <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="flex items-start gap-2.5">
                  <input
                    id={isActiveId}
                    type="checkbox"
                    disabled={isBusy}
                    aria-invalid={errors.isActive ? true : undefined}
                    aria-describedby={
                      errors.isActive ? isActiveErrorId : isActiveHintId
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#0F172A]"
                    {...register('isActive')}
                  />
                  <div className="space-y-1">
                    <label
                      htmlFor={isActiveId}
                      className="block cursor-pointer text-sm font-medium text-slate-900"
                    >
                      Active on storefront
                    </label>
                    <p
                      id={isActiveHintId}
                      className="text-xs leading-relaxed text-slate-600"
                    >
                      Inactive products stay hidden from shoppers while keeping
                      past orders intact.
                    </p>
                  </div>
                </div>
                {errors.isActive?.message ? (
                  <p
                    id={isActiveErrorId}
                    role="alert"
                    className="mt-2 text-xs font-medium text-[#9B2226]"
                  >
                    {errors.isActive.message}
                  </p>
                ) : null}
              </div>
            </div>
          </section>

          <div className="space-y-2.5 rounded-lg border border-slate-200 bg-white p-5">
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={isBusy}
              disabled={isBusy}
              className="h-10 w-full bg-[#0F172A] text-white hover:bg-slate-800 active:bg-slate-950"
            >
              {isBusy
                ? mode === 'create'
                  ? 'Creating Product...'
                  : 'Saving Changes...'
                : mode === 'create'
                  ? 'Create Product'
                  : 'Save Changes'}
            </Button>

            <Link
              href="/admin/products"
              className="inline-flex h-10 w-full items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900"
            >
              Cancel
            </Link>
          </div>
        </aside>
      </div>
    </form>
  );
}
