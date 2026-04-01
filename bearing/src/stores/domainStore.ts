import { create } from 'zustand';
import type { Domain, DomainColourKey } from '../types';
import { storageGet, storageSet } from '../hooks/useStorage';

export const DEFAULT_DOMAINS: Omit<Domain, 'id' | 'createdAt'>[] = [
  { name: 'Family & Relationships', colourKey: 'family', icon: 'family', order: 0, description: '', isVault: false },
  { name: 'Career / Work', colourKey: 'career', icon: 'career', order: 1, description: '', isVault: false },
  { name: 'Financial', colourKey: 'finance', icon: 'finance', order: 2, description: '', isVault: false },
  { name: 'Side Hustles', colourKey: 'hustle', icon: 'hustle', order: 3, description: '', isVault: false },
  { name: 'Health & Wellbeing', colourKey: 'health', icon: 'health', order: 4, description: '', isVault: false },
  { name: 'Hobbies & Interests', colourKey: 'hobbies', icon: 'hobbies', order: 5, description: '', isVault: false },
  { name: 'Personal Growth', colourKey: 'growth', icon: 'growth', order: 6, description: '', isVault: false },
  { name: 'Secret Projects', colourKey: 'secret', icon: 'secret', order: 7, description: '', isVault: true },
];

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

interface DomainState {
  domains: Domain[];
  loadDomains: () => void;
  setDomains: (domains: Domain[]) => void;
  addDomain: (name: string, colourKey: DomainColourKey, icon: string) => void;
  updateDomain: (id: string, partial: Partial<Domain>) => void;
  removeDomain: (id: string) => void;
  reorderDomains: (orderedIds: string[]) => void;
  toggleDomain: (id: string, enabled: boolean) => void;
}

export const useDomainStore = create<DomainState>((set, get) => ({
  domains: [],

  loadDomains: () => {
    const saved = storageGet<Domain[]>('domains:all', []);
    set({ domains: saved });
  },

  setDomains: (domains) => {
    set({ domains });
    storageSet('domains:all', domains);
  },

  addDomain: (name, colourKey, icon) => {
    const domain: Domain = {
      id: generateId(),
      name,
      colourKey,
      icon,
      order: get().domains.length,
      description: '',
      isVault: false,
      createdAt: new Date().toISOString(),
    };
    const updated = [...get().domains, domain];
    set({ domains: updated });
    storageSet('domains:all', updated);
  },

  updateDomain: (id, partial) => {
    const updated = get().domains.map((d) =>
      d.id === id ? { ...d, ...partial } : d
    );
    set({ domains: updated });
    storageSet('domains:all', updated);
  },

  removeDomain: (id) => {
    const updated = get().domains.filter((d) => d.id !== id);
    set({ domains: updated });
    storageSet('domains:all', updated);
  },

  reorderDomains: (orderedIds) => {
    const domains = get().domains;
    const reordered = orderedIds
      .map((id, index) => {
        const domain = domains.find((d) => d.id === id);
        return domain ? { ...domain, order: index } : null;
      })
      .filter(Boolean) as Domain[];
    set({ domains: reordered });
    storageSet('domains:all', reordered);
  },

  toggleDomain: (id, enabled) => {
    // For onboarding: we store enabled state by including/excluding from the list
    if (!enabled) {
      const updated = get().domains.filter((d) => d.id !== id);
      set({ domains: updated });
      storageSet('domains:all', updated);
    }
  },
}));

export function createDefaultDomains(): Domain[] {
  return DEFAULT_DOMAINS.map((d, i) => ({
    ...d,
    id: generateId() + i,
    createdAt: new Date().toISOString(),
  }));
}
