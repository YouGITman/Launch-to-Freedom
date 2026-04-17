import { useState, useEffect, useCallback } from 'react';

function getStorage(): Storage {
  // Use window.storage if available (Persistent Storage API), fallback to localStorage
  return (window as unknown as Record<string, unknown>).storage as Storage || localStorage;
}

export function useStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void, boolean] {
  const [loading, setLoading] = useState(true);
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  useEffect(() => {
    try {
      const storage = getStorage();
      const item = storage.getItem(key);
      if (item !== null) {
        setStoredValue(JSON.parse(item));
      }
    } catch (error) {
      console.warn(`Error reading storage key "${key}":`, error);
    } finally {
      setLoading(false);
    }
  }, [key]);

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      setStoredValue(prev => {
        const newValue = value instanceof Function ? value(prev) : value;
        const storage = getStorage();
        storage.setItem(key, JSON.stringify(newValue));
        return newValue;
      });
    } catch (error) {
      console.warn(`Error writing storage key "${key}":`, error);
    }
  }, [key]);

  return [storedValue, setValue, loading];
}

export function storageGet<T>(key: string, fallback: T): T {
  try {
    const storage = getStorage();
    const item = storage.getItem(key);
    return item !== null ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

export function storageSet<T>(key: string, value: T): void {
  try {
    const storage = getStorage();
    storage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Error writing storage key "${key}":`, error);
  }
}

export function storageClear(): void {
  try {
    const storage = getStorage();
    storage.clear();
  } catch (error) {
    console.warn('Error clearing storage:', error);
  }
}
