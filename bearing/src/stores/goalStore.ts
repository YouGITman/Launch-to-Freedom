import { create } from 'zustand';
import type { Goal } from '../types';
import { storageGet, storageSet } from '../hooks/useStorage';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

interface GoalState {
  goals: Goal[];
  loadGoals: () => void;
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'progress'>) => Goal;
  updateGoal: (id: string, partial: Partial<Goal>) => void;
  removeGoal: (id: string) => void;
  getGoalsForDomain: (domainId: string) => Goal[];
}

export const useGoalStore = create<GoalState>((set, get) => ({
  goals: [],

  loadGoals: () => {
    const saved = storageGet<Goal[]>('goals:all', []);
    set({ goals: saved });
  },

  addGoal: (goalData) => {
    const goal: Goal = {
      ...goalData,
      id: generateId(),
      progress: 0,
      createdAt: new Date().toISOString(),
    };
    const updated = [...get().goals, goal];
    set({ goals: updated });
    storageSet('goals:all', updated);
    return goal;
  },

  updateGoal: (id, partial) => {
    const updated = get().goals.map((g) =>
      g.id === id ? { ...g, ...partial } : g
    );
    set({ goals: updated });
    storageSet('goals:all', updated);
  },

  removeGoal: (id) => {
    const updated = get().goals.filter((g) => g.id !== id);
    set({ goals: updated });
    storageSet('goals:all', updated);
  },

  getGoalsForDomain: (domainId) => {
    return get().goals.filter((g) => g.domainId === domainId);
  },
}));
