import { create } from 'zustand';
import type { CaptureItem } from '../types';
import { storageGet, storageSet } from '../hooks/useStorage';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

interface CaptureState {
  items: CaptureItem[];
  loadCaptures: () => void;
  addCapture: (rawText: string) => CaptureItem;
  removeCapture: (id: string) => void;
  markProcessed: (id: string) => void;
}

export const useCaptureStore = create<CaptureState>((set, get) => ({
  items: [],

  loadCaptures: () => {
    const saved = storageGet<CaptureItem[]>('tasks:inbox', []);
    set({ items: saved });
  },

  addCapture: (rawText) => {
    const item: CaptureItem = {
      id: generateId(),
      rawText,
      createdAt: new Date().toISOString(),
      processed: false,
    };
    const updated = [item, ...get().items];
    set({ items: updated });
    storageSet('tasks:inbox', updated);
    return item;
  },

  removeCapture: (id) => {
    const updated = get().items.filter((i) => i.id !== id);
    set({ items: updated });
    storageSet('tasks:inbox', updated);
  },

  markProcessed: (id) => {
    const updated = get().items.map((i) =>
      i.id === id ? { ...i, processed: true } : i
    );
    set({ items: updated });
    storageSet('tasks:inbox', updated);
  },
}));
