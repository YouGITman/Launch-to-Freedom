import { create } from 'zustand';
import type { Project } from '../types';
import { storageGet, storageSet } from '../hooks/useStorage';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

interface ProjectState {
  projects: Project[];
  loadProjects: () => void;
  addProject: (project: Omit<Project, 'id' | 'createdAt' | 'progress'>) => Project;
  updateProject: (id: string, partial: Partial<Project>) => void;
  removeProject: (id: string) => void;
  getProjectsForDomain: (domainId: string) => Project[];
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],

  loadProjects: () => {
    const saved = storageGet<Project[]>('projects:all', []);
    set({ projects: saved });
  },

  addProject: (projectData) => {
    const project: Project = {
      ...projectData,
      id: generateId(),
      progress: 0,
      createdAt: new Date().toISOString(),
    };
    const updated = [...get().projects, project];
    set({ projects: updated });
    storageSet('projects:all', updated);
    return project;
  },

  updateProject: (id, partial) => {
    const updated = get().projects.map((p) =>
      p.id === id ? { ...p, ...partial } : p
    );
    set({ projects: updated });
    storageSet('projects:all', updated);
  },

  removeProject: (id) => {
    const updated = get().projects.filter((p) => p.id !== id);
    set({ projects: updated });
    storageSet('projects:all', updated);
  },

  getProjectsForDomain: (domainId) => {
    return get().projects.filter((p) => p.domainId === domainId);
  },
}));
