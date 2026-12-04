import { createJSONStorage, type PersistStorage, type StateStorage } from 'zustand/middleware';

const safeClientStorage: StateStorage = {
  getItem: (name) => {
    try {
      const value = window.localStorage.getItem(name);
      if (value !== null) {
        JSON.parse(value);
      }
      return value;
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Ignore storage quota or security errors.
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore storage security errors.
    }
  },
};

/**
 * Creates a Zustand JSON storage backed by window.localStorage on the client and skipped during SSR.
 */
export function createSafeClientJsonStorage<S>():
  | PersistStorage<S, unknown>
  | undefined {
  return createJSONStorage<S>(() => {
    if (typeof window === 'undefined') {
      throw new Error('Storage unavailable during SSR');
    }
    return safeClientStorage;
  });
}
