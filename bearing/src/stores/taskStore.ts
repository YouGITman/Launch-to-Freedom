import { create } from 'zustand';
import type { Task, CompassQuadrant, TaskStatus } from '../types';
import { storageGet, storageSet } from '../hooks/useStorage';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

interface TaskState {
  tasks: Task[];
  loadTasks: () => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'order'>) => Task;
  updateTask: (id: string, partial: Partial<Task>) => void;
  removeTask: (id: string) => void;
  completeTask: (id: string) => void;
  uncompleteTask: (id: string) => void;
  getTasksForDomain: (domainId: string) => Task[];
  getTasksForToday: () => Task[];
  getTasksByQuadrant: (quadrant: CompassQuadrant) => Task[];
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],

  loadTasks: () => {
    const saved = storageGet<Task[]>('tasks:all', []);
    set({ tasks: saved });
  },

  addTask: (taskData) => {
    const task: Task = {
      ...taskData,
      id: generateId(),
      order: get().tasks.length,
      createdAt: new Date().toISOString(),
    };
    const updated = [...get().tasks, task];
    set({ tasks: updated });
    storageSet('tasks:all', updated);
    return task;
  },

  updateTask: (id, partial) => {
    const updated = get().tasks.map((t) =>
      t.id === id ? { ...t, ...partial } : t
    );
    set({ tasks: updated });
    storageSet('tasks:all', updated);
  },

  removeTask: (id) => {
    const updated = get().tasks.filter((t) => t.id !== id);
    set({ tasks: updated });
    storageSet('tasks:all', updated);
  },

  completeTask: (id) => {
    const updated = get().tasks.map((t) =>
      t.id === id ? { ...t, status: 'done' as TaskStatus, completedAt: new Date().toISOString() } : t
    );
    set({ tasks: updated });
    storageSet('tasks:all', updated);
  },

  uncompleteTask: (id) => {
    const updated = get().tasks.map((t) =>
      t.id === id ? { ...t, status: 'todo' as TaskStatus, completedAt: undefined } : t
    );
    set({ tasks: updated });
    storageSet('tasks:all', updated);
  },

  getTasksForDomain: (domainId) => {
    return get().tasks.filter((t) => t.domainId === domainId);
  },

  getTasksForToday: () => {
    const today = new Date().toISOString().split('T')[0];
    return get().tasks.filter(
      (t) => t.dueDate === today || (t.status !== 'done' && t.quadrant)
    );
  },

  getTasksByQuadrant: (quadrant) => {
    return get().tasks.filter((t) => t.quadrant === quadrant && t.status !== 'done');
  },
}));
