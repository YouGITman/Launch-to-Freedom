import { create } from 'zustand';
import type { UserSettings, AIDials } from '../types';
import { storageGet, storageSet } from '../hooks/useStorage';

const defaultDials: AIDials = {
  challengeLevel: 60,
  suggestionStyle: 50,
  communication: 40,
  proactivity: 70,
  motivationTone: 50,
};

const defaultSettings: UserSettings = {
  theme: 'dark',
  aiDials: defaultDials,
  dailyReminderTime: '08:00',
  weeklyReviewDay: 0, // Sunday
  weeklyReviewTime: '18:00',
  deadlineAlertDays: 3,
};

interface SettingsState {
  settings: UserSettings;
  loadSettings: () => void;
  updateSettings: (partial: Partial<UserSettings>) => void;
  updateAIDials: (partial: Partial<AIDials>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: defaultSettings,

  loadSettings: () => {
    const saved = storageGet<UserSettings>('user:settings', defaultSettings);
    set({ settings: { ...defaultSettings, ...saved } });
  },

  updateSettings: (partial) => {
    const updated = { ...get().settings, ...partial };
    set({ settings: updated });
    storageSet('user:settings', updated);
  },

  updateAIDials: (partial) => {
    const updated = {
      ...get().settings,
      aiDials: { ...get().settings.aiDials, ...partial },
    };
    set({ settings: updated });
    storageSet('user:settings', updated);
  },

  resetSettings: () => {
    set({ settings: defaultSettings });
    storageSet('user:settings', defaultSettings);
  },
}));
