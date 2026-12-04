import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createSafeClientJsonStorage } from './persist-storage';

export interface WishlistStoreState {
  productIds: string[];
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  addItem: (productId: string) => void;
  removeItem: (productId: string) => void;
  toggleItem: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  clearWishlist: () => void;
}

export const WISHLIST_STORAGE_KEY = 'store-wishlist-v1';

export const useWishlistStore = create<WishlistStoreState>()(
  persist(
    (set, get) => ({
      productIds: [],
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      addItem: (productId) =>
        set((state) => {
          const normalizedId = productId.trim();
          if (!normalizedId || state.productIds.includes(normalizedId)) {
            return state;
          }
          return {
            productIds: [...state.productIds, normalizedId],
          };
        }),

      removeItem: (productId) =>
        set((state) => {
          const normalizedId = productId.trim();
          return {
            productIds: state.productIds.filter((id) => id !== normalizedId),
          };
        }),

      toggleItem: (productId) =>
        set((state) => {
          const normalizedId = productId.trim();
          if (!normalizedId) {
            return state;
          }
          if (state.productIds.includes(normalizedId)) {
            return {
              productIds: state.productIds.filter((id) => id !== normalizedId),
            };
          }
          return {
            productIds: [...state.productIds, normalizedId],
          };
        }),

      isWishlisted: (productId) => {
        const normalizedId = productId.trim();
        return get().productIds.includes(normalizedId);
      },

      clearWishlist: () => set({ productIds: [] }),
    }),
    {
      name: WISHLIST_STORAGE_KEY,
      storage: createSafeClientJsonStorage<Partial<WishlistStoreState>>(),
      partialize: (state) => ({ productIds: state.productIds }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
        } else if (typeof window !== 'undefined') {
          queueMicrotask(() => {
            useWishlistStore.setState({ hasHydrated: true });
          });
        }
      },
    }
  )
);
