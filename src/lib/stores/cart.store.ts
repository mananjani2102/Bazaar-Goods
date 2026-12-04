import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createSafeClientJsonStorage } from './persist-storage';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
}

export interface CartStoreState {
  items: CartItem[];
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
  setItems: (items: CartItem[]) => void;
}

export const CART_STORAGE_KEY = 'store-cart-v1';

function normalizeVariantKey(variant: string): string {
  return typeof variant === 'string' ? variant.trim() : '';
}

function clampQuantity(quantity: number, stock: number): number {
  const safeStock = Math.max(0, Math.floor(stock));
  if (safeStock <= 0) {
    return 0;
  }
  const safeQty = Number.isFinite(quantity) ? Math.floor(quantity) : 1;
  return Math.min(safeStock, Math.max(1, safeQty));
}

function sanitizeCartItems(rawItems: CartItem[]): CartItem[] {
  const merged = new Map<string, CartItem>();

  for (const raw of rawItems) {
    if (!raw || typeof raw.productId !== 'string') {
      continue;
    }
    const productId = raw.productId.trim();
    if (!productId) {
      continue;
    }
    const stock = Number.isFinite(raw.stock) ? Math.max(0, Math.floor(raw.stock)) : 0;
    if (stock <= 0) {
      continue;
    }

    const variant = normalizeVariantKey(raw.variant);
    const key = `${productId}::${variant}`;
    const existing = merged.get(key);

    if (existing) {
      const nextQty = clampQuantity(existing.quantity + raw.quantity, stock);
      if (nextQty > 0) {
        merged.set(key, {
          ...existing,
          name: raw.name,
          price: raw.price,
          image: raw.image,
          stock,
          quantity: nextQty,
        });
      }
    } else {
      const qty = clampQuantity(raw.quantity, stock);
      if (qty > 0) {
        merged.set(key, {
          productId,
          name: raw.name,
          price: raw.price,
          image: raw.image,
          variant,
          quantity: qty,
          stock,
        });
      }
    }
  }

  return Array.from(merged.values());
}

export const useCartStore = create<CartStoreState>()(
  persist(
    (set) => ({
      items: [],
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      addItem: (item) =>
        set((state) => {
          const productId = item.productId.trim();
          const stock = Number.isFinite(item.stock)
            ? Math.max(0, Math.floor(item.stock))
            : 0;

          if (!productId || stock <= 0) {
            return state;
          }

          const variant = normalizeVariantKey(item.variant);
          const incomingQty = clampQuantity(item.quantity, stock);
          if (incomingQty <= 0) {
            return state;
          }

          const existingIndex = state.items.findIndex(
            (entry) =>
              entry.productId === productId &&
              normalizeVariantKey(entry.variant) === variant
          );

          if (existingIndex === -1) {
            return {
              items: [
                ...state.items,
                {
                  productId,
                  name: item.name,
                  price: item.price,
                  image: item.image,
                  variant,
                  quantity: incomingQty,
                  stock,
                },
              ],
            };
          }

          const nextItems = state.items.map((entry, index) => {
            if (index !== existingIndex) {
              return entry;
            }
            return {
              ...entry,
              name: item.name,
              price: item.price,
              image: item.image,
              stock,
              quantity: clampQuantity(entry.quantity + incomingQty, stock),
            };
          });

          return { items: nextItems };
        }),

      removeItem: (productId, variant) =>
        set((state) => {
          const targetId = productId.trim();
          const targetVariant = normalizeVariantKey(variant);
          return {
            items: state.items.filter(
              (entry) =>
                !(
                  entry.productId === targetId &&
                  normalizeVariantKey(entry.variant) === targetVariant
                )
            ),
          };
        }),

      increaseQuantity: (productId, variant) =>
        set((state) => {
          const targetId = productId.trim();
          const targetVariant = normalizeVariantKey(variant);
          return {
            items: state.items.map((entry) => {
              if (
                entry.productId !== targetId ||
                normalizeVariantKey(entry.variant) !== targetVariant
              ) {
                return entry;
              }
              if (entry.stock <= 0 || entry.quantity >= entry.stock) {
                return entry;
              }
              return {
                ...entry,
                quantity: Math.min(entry.stock, entry.quantity + 1),
              };
            }),
          };
        }),

      decreaseQuantity: (productId, variant) =>
        set((state) => {
          const targetId = productId.trim();
          const targetVariant = normalizeVariantKey(variant);
          return {
            items: state.items.map((entry) => {
              if (
                entry.productId !== targetId ||
                normalizeVariantKey(entry.variant) !== targetVariant
              ) {
                return entry;
              }
              if (entry.quantity <= 1) {
                return entry;
              }
              return {
                ...entry,
                quantity: Math.max(1, entry.quantity - 1),
              };
            }),
          };
        }),

      clearCart: () => set({ items: [] }),

      setItems: (items) => set({ items: sanitizeCartItems(items) }),
    }),
    {
      name: CART_STORAGE_KEY,
      storage: createSafeClientJsonStorage<Partial<CartStoreState>>(),
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
        } else if (typeof window !== 'undefined') {
          queueMicrotask(() => {
            useCartStore.setState({ hasHydrated: true });
          });
        }
      },
    }
  )
);
