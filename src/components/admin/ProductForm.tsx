'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, Layers, Plus, Trash2 } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { ProductImage } from '@/components/ui/ProductImage';
import { Textarea } from '@/components/ui/Textarea';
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
  const isActiveId = React.useId();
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
  const images = watchedImages ?? [];
  const productName = watchedName || 'Product';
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
      className="space-y-5"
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
        >
          {serverError}
        </Alert>
      ) : null}

      <section className="space-y-4 rounded-md border border-[#D5D9DF] bg-background p-4 sm:p-5">
        <div className="border-b border-[#E5E7EB] pb-2.5">
          <h2 className="text-sm font-semibold text-foreground">
            Product Details
          </h2>
          <p className="text-xs text-secondary">
            Core catalog attributes, pricing, and inventory stock.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Price (INR)"
            type="number"
            min={0}
            step="any"
            placeholder="0"
            required
            disabled={isBusy}
            error={errors.price?.message}
            {...register('price', { valueAsNumber: true })}
          />

          <Input
            label="Stock quantity"
            type="number"
            min={0}
            step={1}
            placeholder="0"
            hint="Whole number of units currently available."
            required
            disabled={isBusy}
            error={errors.stock?.message}
            {...register('stock', { valueAsNumber: true })}
          />
        </div>

        <Textarea
          label="Description"
          rows={4}
          placeholder="Describe key materials, dimensions, or technical specifications (at least 10 characters)."
          required
          disabled={isBusy}
          error={errors.description?.message}
          {...register('description')}
        />

        <div className="rounded border border-[#D5D9DF] bg-[#F8F9FA] p-3">
          <div className="flex items-start gap-2.5">
            <input
              id={isActiveId}
              type="checkbox"
              disabled={isBusy}
              aria-invalid={errors.isActive ? true : undefined}
              aria-describedby={errors.isActive ? isActiveErrorId : undefined}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-strong accent-[#1e4d40]"
              {...register('isActive')}
            />
            <div className="space-y-0.5">
              <label
                htmlFor={isActiveId}
                className="block text-sm font-medium text-foreground"
              >
                Active on storefront
              </label>
              <p className="text-xs text-secondary">
                When unchecked, the product is hidden from customers but
                preserved in past orders and admin listings.
              </p>
            </div>
          </div>
          {errors.isActive?.message ? (
            <p
              id={isActiveErrorId}
              role="alert"
              className="mt-1.5 text-xs font-medium text-[#B91C1C]"
            >
              {errors.isActive.message}
            </p>
          ) : null}
        </div>
      </section>

      <section className="space-y-4 rounded-md border border-[#D5D9DF] bg-background p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-2.5">
          <div className="flex items-center gap-2">
            <ImagePlus
              className="h-4 w-4 text-secondary"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Product Images
              </h2>
              <p className="text-xs text-secondary">
                Optional. Use relative /images/... paths or https:// URLs (up to
                10).
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddImage}
            disabled={isBusy || images.length >= 10}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Image URL</span>
          </Button>
        </div>

        {imagesRootError ? (
          <p role="alert" className="text-xs font-medium text-[#B91C1C]">
            {imagesRootError}
          </p>
        ) : null}

        {images.length === 0 ? (
          <p className="rounded border border-dashed border-[#D5D9DF] bg-[#F8F9FA] px-3 py-4 text-xs text-secondary">
            No image URLs added. Products without images render a neutral
            placeholder block with the product name.
          </p>
        ) : (
          <div className="space-y-3">
            {images.map((imageUrl, index) => {
              const inputId = `product-image-${index}`;
              const errorId = `${inputId}-error`;
              const rowError = errors.images?.[index]?.message;
              const trimmedPreview = imageUrl.trim();
              const canPreview =
                trimmedPreview.startsWith('/images/') ||
                trimmedPreview.startsWith('http://') ||
                trimmedPreview.startsWith('https://');

              return (
                <div
                  key={inputId}
                  className="flex flex-col gap-2 rounded border border-[#E5E7EB] bg-[#F8F9FA] p-3 sm:flex-row sm:items-start"
                >
                  {canPreview ? (
                    <div className="w-11 shrink-0">
                      <ProductImage
                        src={trimmedPreview}
                        alt={`${productName} preview ${index + 1}`}
                        name={productName}
                        sizes="44px"
                      />
                    </div>
                  ) : null}

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Label htmlFor={inputId}>Image URL {index + 1}</Label>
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
                      className={`block h-9 w-full rounded border bg-background px-3 text-sm text-foreground placeholder:text-subtle-text transition-colors duration-150 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-muted disabled:text-secondary ${
                        rowError
                          ? 'border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]/20'
                          : 'border-border-strong focus:border-accent focus:ring-accent/20'
                      }`}
                    />
                    {rowError ? (
                      <p
                        id={errorId}
                        role="alert"
                        className="text-xs font-medium text-[#B91C1C]"
                      >
                        {rowError}
                      </p>
                    ) : null}
                  </div>

                  <div className="sm:pt-6">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => handleRemoveImage(index)}
                      aria-label={`Remove image ${index + 1}`}
                      className="h-9 border-[#FECACA] text-[#B91C1C] hover:bg-[#FEF2F2]"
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

      <section className="space-y-4 rounded-md border border-[#D5D9DF] bg-background p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-2.5">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-secondary" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Product Variants
              </h2>
              <p className="text-xs text-secondary">
                Optional. Add variant groups such as Color or Size with
                comma-separated options.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddVariant}
            disabled={isBusy || variantFields.length >= 10}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Variant</span>
          </Button>
        </div>

        {variantsRootError ? (
          <p role="alert" className="text-xs font-medium text-[#B91C1C]">
            {variantsRootError}
          </p>
        ) : null}

        {variantFields.length === 0 ? (
          <p className="rounded border border-dashed border-[#D5D9DF] bg-[#F8F9FA] px-3 py-4 text-xs text-secondary">
            No variant groups configured. Customers will order this product as a
            single standard option.
          </p>
        ) : (
          <div className="space-y-3">
            {variantFields.map((field, index) => {
              const nameError = errors.variants?.[index]?.name?.message;
              const optionsError = readVariantOptionsError(
                errors.variants?.[index]
              );
              const rawOptionsText =
                variantOptionsDrafts[field.id] ??
                (Array.isArray(field.options) ? field.options.join(', ') : '');

              return (
                <div
                  key={field.id}
                  className="grid grid-cols-1 gap-3 rounded border border-[#E5E7EB] bg-[#F8F9FA] p-3 md:grid-cols-12 md:items-start"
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

                  <div className="md:col-span-2 md:pt-7">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => handleRemoveVariant(index, field.id)}
                      aria-label={`Remove variant ${index + 1}`}
                      className="h-10 w-full border-[#FECACA] text-[#B91C1C] hover:bg-[#FEF2F2]"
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

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#D5D9DF] pt-4">
        <Link
          href="/admin/products"
          className="inline-flex h-10 items-center rounded-md border border-border-strong bg-background px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface"
        >
          Cancel
        </Link>
        <Button
          type="submit"
          variant="primary"
          size="md"
          loading={isBusy}
          disabled={isBusy}
        >
          {isBusy
            ? mode === 'create'
              ? 'Creating Product...'
              : 'Saving Changes...'
            : mode === 'create'
              ? 'Create Product'
              : 'Save Changes'}
        </Button>
      </div>
    </form>
  );
}
