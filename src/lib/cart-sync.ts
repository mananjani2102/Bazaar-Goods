'use client';

import * as React from 'react';
import { useSession } from 'next-auth/react';
import type { ServerCartResult } from '@/lib/services/cart.service';
import { useCartStore, type CartItem } from '@/lib/stores/cart.store';
import type { CartItemDTO } from '@/types';

const SYNCED_USER_STORAGE_KEY = 'store-cart-synced-user';
const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

interface CartApiResponse {
  success: boolean;
  data?: ServerCartResult;
  message?: string;
}

export interface CartMutationOutcome {
  ok: boolean;
  alreadyAtMax: boolean;
  clampedToStock: boolean;
  warnings: string[];
  errorMessage?: string;
}

let syncRevision = 0;
let loggingOut = false;
let mutatedWhileAuthLoading = false;
let inMemoryFetchedUserId: string | null = null;
let activeMerge: { userId: string; promise: Promise<ServerCartResult | null> } | null =
  null;
let activeRefresh: { userId: string; promise: Promise<ServerCartResult | null> } | null =
  null;
let mutationQueue: Promise<void> = Promise.resolve();
let pendingSyncCount = 0;

let syncWarnings: string[] = [];
const warningListeners = new Set<() => void>();
const emptyWarnings: string[] = [];

function notifyWarningListeners(): void {
  warningListeners.forEach((listener) => listener());
}

function setSyncWarnings(nextWarnings: string[]): void {
  syncWarnings = nextWarnings;
  notifyWarningListeners();
}

export function clearCartSyncWarnings(): void {
  if (syncWarnings.length > 0) {
    setSyncWarnings([]);
  }
}

export function useCartSyncWarnings(): string[] {
  return React.useSyncExternalStore(
    (listener) => {
      warningListeners.add(listener);
      return () => {
        warningListeners.delete(listener);
      };
    },
    () => syncWarnings,
    () => emptyWarnings
  );
}

function getSyncedUserId(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage.getItem(SYNCED_USER_STORAGE_KEY);
  } catch {
    return null;
  }
}

function setSyncedUserId(userId: string): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(SYNCED_USER_STORAGE_KEY, userId);
  } catch {
    // Ignore storage errors.
  }
}

function clearSyncedUserId(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(SYNCED_USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

function toStoreCartItems(items: CartItemDTO[]): CartItem[] {
  return items.map((item) => ({
    productId: item.productId,
    name: item.name,
    price: item.price,
    image: item.image,
    variant: item.variant,
    quantity: item.quantity,
    stock: typeof item.stock === 'number' ? item.stock : item.quantity,
  }));
}

function toCartSyncPayload(items: CartItem[]) {
  return items
    .filter(
      (item) =>
        OBJECT_ID_REGEX.test(item.productId.trim()) &&
        Number.isFinite(item.quantity) &&
        item.quantity >= 1
    )
    .slice(0, 100)
    .map((item) => ({
      productId: item.productId.trim(),
      variant: item.variant.trim(),
      quantity: Math.min(99, Math.max(1, Math.floor(item.quantity))),
    }));
}

async function putCartApi(
  mode: 'merge' | 'replace',
  items: CartItem[]
): Promise<{ ok: boolean; data: ServerCartResult | null; errorMessage?: string }> {
  try {
    const response = await fetch('/api/cart', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        mode,
        items: toCartSyncPayload(items),
      }),
    });

    const payload = (await response.json()) as CartApiResponse;
    if (!response.ok || !payload.success || !payload.data) {
      return {
        ok: false,
        data: null,
        errorMessage: payload.message ?? 'Unable to sync cart right now.',
      };
    }

    return {
      ok: true,
      data: payload.data,
    };
  } catch {
    return {
      ok: false,
      data: null,
      errorMessage: 'Unable to sync cart right now. Please try again.',
    };
  }
}

async function getCartApi(): Promise<ServerCartResult | null> {
  try {
    const response = await fetch('/api/cart', {
      method: 'GET',
      cache: 'no-store',
    });
    if (!response.ok) {
      return null;
    }
    const payload = (await response.json()) as CartApiResponse;
    if (!payload.success || !payload.data) {
      return null;
    }
    return payload.data;
  } catch {
    return null;
  }
}

export function markAuthLoginStarted(): void {
  loggingOut = false;
}

export function markSessionUnauthenticated(): void {
  loggingOut = false;
  inMemoryFetchedUserId = null;
}

/**
 * Clears the local Zustand cart and synced-user marker on logout while leaving MongoDB intact.
 */
export function clearLocalCartOnLogout(): void {
  loggingOut = true;
  syncRevision += 1;
  activeMerge = null;
  activeRefresh = null;
  inMemoryFetchedUserId = null;
  mutatedWhileAuthLoading = false;
  clearSyncedUserId();
  setSyncWarnings([]);
  useCartStore.getState().clearCart();
}

async function mergeCartOnLogin(
  userId: string,
  onMerged?: () => void
): Promise<ServerCartResult | null> {
  if (loggingOut) {
    return null;
  }

  if (activeMerge?.userId === userId) {
    return activeMerge.promise;
  }

  const requestRevision = syncRevision;
  const guestItems = useCartStore.getState().items;

  pendingSyncCount += 1;
  const promise = (async (): Promise<ServerCartResult | null> => {
    try {
      const result = await putCartApi('merge', guestItems);
      if (loggingOut || !result.ok || !result.data) {
        return null;
      }

      setSyncedUserId(userId);
      inMemoryFetchedUserId = userId;
      mutatedWhileAuthLoading = false;

      if (syncRevision === requestRevision) {
        useCartStore.getState().setItems(toStoreCartItems(result.data.items));
        if (result.data.warnings.length > 0) {
          setSyncWarnings(result.data.warnings);
        }
        onMerged?.();
      } else {
        // Re-sync if the user mutated the cart while login merge was in flight.
        await persistCartMutation(userId);
      }

      return result.data;
    } finally {
      pendingSyncCount = Math.max(0, pendingSyncCount - 1);
      if (activeMerge?.userId === userId) {
        activeMerge = null;
      }
    }
  })();

  activeMerge = { userId, promise };
  return promise;
}

async function refreshCartFromServer(
  userId: string
): Promise<ServerCartResult | null> {
  if (loggingOut) {
    return null;
  }

  if (activeRefresh?.userId === userId) {
    return activeRefresh.promise;
  }

  const requestRevision = syncRevision;
  pendingSyncCount += 1;

  const promise = (async (): Promise<ServerCartResult | null> => {
    try {
      const serverCart = await getCartApi();
      if (loggingOut || !serverCart) {
        return null;
      }

      inMemoryFetchedUserId = userId;

      if (syncRevision === requestRevision) {
        useCartStore.getState().setItems(toStoreCartItems(serverCart.items));
        if (serverCart.warnings.length > 0) {
          setSyncWarnings(serverCart.warnings);
        }
      }

      return serverCart;
    } finally {
      pendingSyncCount = Math.max(0, pendingSyncCount - 1);
      if (activeRefresh?.userId === userId) {
        activeRefresh = null;
      }
    }
  })();

  activeRefresh = { userId, promise };
  return promise;
}

/**
 * Coordinates initial DB sync or guest merge once Zustand is hydrated and auth is resolved.
 */
export async function syncSessionCart(
  userId: string,
  onMerged?: () => void
): Promise<void> {
  if (loggingOut || !userId) {
    return;
  }

  const syncedUser = getSyncedUserId();
  if (syncedUser !== userId) {
    await mergeCartOnLogin(userId, onMerged);
    return;
  }

  if (mutatedWhileAuthLoading) {
    mutatedWhileAuthLoading = false;
    await persistCartMutation(userId);
    return;
  }

  if (inMemoryFetchedUserId !== userId) {
    await refreshCartFromServer(userId);
  }
}

/**
 * Persists the current Zustand cart to MongoDB sequentially and reconciles with server state.
 */
export function persistCartMutation(
  userId?: string
): Promise<{ ok: boolean; data: ServerCartResult | null; errorMessage?: string }> {
  syncRevision += 1;
  const targetRevision = syncRevision;
  pendingSyncCount += 1;

  const task = mutationQueue.then(async () => {
    try {
      if (loggingOut) {
        return { ok: false, data: null };
      }

      if (activeMerge) {
        await activeMerge.promise;
      }

      if (loggingOut) {
        return { ok: false, data: null };
      }

      const currentItems = useCartStore.getState().items;
      const shouldMergeFirst =
        Boolean(userId) && getSyncedUserId() !== userId;
      const mode: 'merge' | 'replace' = shouldMergeFirst ? 'merge' : 'replace';

      const result = await putCartApi(mode, currentItems);

      if (loggingOut) {
        return { ok: false, data: null };
      }

      if (result.ok && result.data) {
        if (userId) {
          setSyncedUserId(userId);
          inMemoryFetchedUserId = userId;
        }
        if (syncRevision === targetRevision) {
          useCartStore.getState().setItems(toStoreCartItems(result.data.items));
          setSyncWarnings(result.data.warnings);
        }
      }

      return result;
    } finally {
      pendingSyncCount = Math.max(0, pendingSyncCount - 1);
    }
  });

  mutationQueue = task.then(
    () => undefined,
    () => undefined
  );

  return task;
}

/**
 * Waits until any active login merge or queued cart persistence completes.
 */
export async function waitForPendingCartSync(): Promise<void> {
  if (activeMerge) {
    await activeMerge.promise;
  }
  if (activeRefresh) {
    await activeRefresh.promise;
  }
  await mutationQueue;
}

export function isCartSyncPending(): boolean {
  return pendingSyncCount > 0;
}

/**
 * Hook providing cart mutation actions that update Zustand immediately and sync to MongoDB when logged in.
 */
export function useCartActions() {
  const { data: session, status } = useSession();
  const userId =
    status === 'authenticated' && typeof session?.user?.id === 'string'
      ? session.user.id
      : undefined;

  const runSyncedMutation = React.useCallback(
    async (
      options?: {
        alreadyAtMax?: boolean;
        clampedToStock?: boolean;
        skipServerWrite?: boolean;
      }
    ): Promise<CartMutationOutcome> => {
      const alreadyAtMax = Boolean(options?.alreadyAtMax);
      const clampedToStock = Boolean(options?.clampedToStock);

      if (options?.skipServerWrite) {
        return {
          ok: true,
          alreadyAtMax,
          clampedToStock,
          warnings: [],
        };
      }

      if (status === 'loading') {
        mutatedWhileAuthLoading = true;
        return {
          ok: true,
          alreadyAtMax,
          clampedToStock,
          warnings: [],
        };
      }

      if (!userId) {
        return {
          ok: true,
          alreadyAtMax,
          clampedToStock,
          warnings: [],
        };
      }

      const result = await persistCartMutation(userId);
      return {
        ok: result.ok,
        alreadyAtMax,
        clampedToStock,
        warnings: result.data?.warnings ?? [],
        errorMessage: result.errorMessage,
      };
    },
    [status, userId]
  );

  const addItem = React.useCallback(
    async (item: CartItem): Promise<CartMutationOutcome> => {
      if (!item.productId.trim() || item.stock <= 0) {
        return {
          ok: false,
          alreadyAtMax: false,
          clampedToStock: false,
          warnings: [],
          errorMessage: 'This product is currently out of stock.',
        };
      }

      const normalizedVariant = item.variant.trim();
      const existing = useCartStore
        .getState()
        .items.find(
          (entry) =>
            entry.productId === item.productId.trim() &&
            entry.variant.trim() === normalizedVariant
        );

      const currentQty = existing?.quantity ?? 0;
      const alreadyAtMax = currentQty >= item.stock;
      const clampedToStock = !alreadyAtMax && currentQty + item.quantity > item.stock;

      if (alreadyAtMax) {
        return {
          ok: true,
          alreadyAtMax: true,
          clampedToStock: false,
          warnings: [],
        };
      }

      useCartStore.getState().addItem(item);
      return runSyncedMutation({ clampedToStock });
    },
    [runSyncedMutation]
  );

  const removeItem = React.useCallback(
    async (productId: string, variant: string): Promise<CartMutationOutcome> => {
      useCartStore.getState().removeItem(productId, variant);
      return runSyncedMutation();
    },
    [runSyncedMutation]
  );

  const increaseQuantity = React.useCallback(
    async (productId: string, variant: string): Promise<CartMutationOutcome> => {
      const target = useCartStore
        .getState()
        .items.find(
          (entry) =>
            entry.productId === productId.trim() &&
            entry.variant.trim() === variant.trim()
        );

      if (!target || target.quantity >= target.stock) {
        return {
          ok: true,
          alreadyAtMax: true,
          clampedToStock: false,
          warnings: [],
        };
      }

      useCartStore.getState().increaseQuantity(productId, variant);
      return runSyncedMutation();
    },
    [runSyncedMutation]
  );

  const decreaseQuantity = React.useCallback(
    async (productId: string, variant: string): Promise<CartMutationOutcome> => {
      const target = useCartStore
        .getState()
        .items.find(
          (entry) =>
            entry.productId === productId.trim() &&
            entry.variant.trim() === variant.trim()
        );

      if (!target || target.quantity <= 1) {
        return {
          ok: true,
          alreadyAtMax: false,
          clampedToStock: false,
          warnings: [],
          ...(target ? {} : {}),
        };
      }

      useCartStore.getState().decreaseQuantity(productId, variant);
      return runSyncedMutation();
    },
    [runSyncedMutation]
  );

  const clearCart = React.useCallback(async (): Promise<CartMutationOutcome> => {
    const hadItems = useCartStore.getState().items.length > 0;
    useCartStore.getState().clearCart();
    clearCartSyncWarnings();
    return runSyncedMutation({ skipServerWrite: !hadItems });
  }, [runSyncedMutation]);

  const waitForPendingSync = React.useCallback(async () => {
    await waitForPendingCartSync();
    if (userId && getSyncedUserId() !== userId) {
      await syncSessionCart(userId);
    }
  }, [userId]);

  return {
    addItem,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    waitForPendingSync,
    isAuthenticated: status === 'authenticated',
    isAuthLoading: status === 'loading',
  };
}
