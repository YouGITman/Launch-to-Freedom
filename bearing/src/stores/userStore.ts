import { create } from 'zustand';
import type { UserProfile } from '../types';
import { storageGet, storageSet } from '../hooks/useStorage';

const defaultProfile: UserProfile = {
  name: '',
  onboarded: false,
  createdAt: new Date().toISOString(),
};

interface UserState {
  profile: UserProfile;
  loadProfile: () => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  completeOnboarding: () => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  profile: defaultProfile,

  loadProfile: () => {
    const saved = storageGet<UserProfile>('user:profile', defaultProfile);
    set({ profile: { ...defaultProfile, ...saved } });
  },

  updateProfile: (partial) => {
    const updated = { ...get().profile, ...partial };
    set({ profile: updated });
    storageSet('user:profile', updated);
  },

  completeOnboarding: () => {
    const updated = { ...get().profile, onboarded: true };
    set({ profile: updated });
    storageSet('user:profile', updated);
  },
}));
