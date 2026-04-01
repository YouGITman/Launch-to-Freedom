import { create } from 'zustand';
import type { Project, Milestone } from '../types';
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
  addMilestone: (projectId: string, title: string, targetDate: string) => void;
  updateMilestone: (projectId: string, milestoneId: string, partial: Partial<Milestone>) => void;
  removeMilestone: (projectId: string, milestoneId: string) => void;
  completeMilestone: (projectId: string, milestoneId: string) => void;
  linkTaskToMilestone: (projectId: string, milestoneId: string, taskId: string) => void;
  unlinkTaskFromMilestone: (projectId: string, milestoneId: string, taskId: string) => void;
  recalculateProgress: (projectId: string) => void;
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

  addMilestone: (projectId, title, targetDate) => {
    const milestone: Milestone = {
      id: generateId(),
      title,
      targetDate,
      completed: false,
      tasks: [],
    };
    const updated = get().projects.map((p) =>
      p.id === projectId ? { ...p, milestones: [...p.milestones, milestone] } : p
    );
    set({ projects: updated });
    storageSet('projects:all', updated);
  },

  updateMilestone: (projectId, milestoneId, partial) => {
    const updated = get().projects.map((p) => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        milestones: p.milestones.map((m) =>
          m.id === milestoneId ? { ...m, ...partial } : m
        ),
      };
    });
    set({ projects: updated });
    storageSet('projects:all', updated);
  },

  removeMilestone: (projectId, milestoneId) => {
    const updated = get().projects.map((p) => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        milestones: p.milestones.filter((m) => m.id !== milestoneId),
      };
    });
    set({ projects: updated });
    storageSet('projects:all', updated);
  },

  completeMilestone: (projectId, milestoneId) => {
    const updated = get().projects.map((p) => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        milestones: p.milestones.map((m) =>
          m.id === milestoneId
            ? { ...m, completed: !m.completed, completedAt: !m.completed ? new Date().toISOString() : undefined }
            : m
        ),
      };
    });
    set({ projects: updated });
    storageSet('projects:all', updated);
    get().recalculateProgress(projectId);
  },

  linkTaskToMilestone: (projectId, milestoneId, taskId) => {
    const updated = get().projects.map((p) => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        milestones: p.milestones.map((m) =>
          m.id === milestoneId && !m.tasks.includes(taskId)
            ? { ...m, tasks: [...m.tasks, taskId] }
            : m
        ),
      };
    });
    set({ projects: updated });
    storageSet('projects:all', updated);
  },

  unlinkTaskFromMilestone: (projectId, milestoneId, taskId) => {
    const updated = get().projects.map((p) => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        milestones: p.milestones.map((m) =>
          m.id === milestoneId ? { ...m, tasks: m.tasks.filter((t) => t !== taskId) } : m
        ),
      };
    });
    set({ projects: updated });
    storageSet('projects:all', updated);
  },

  recalculateProgress: (projectId) => {
    const project = get().projects.find((p) => p.id === projectId);
    if (!project || project.milestones.length === 0) return;
    const completed = project.milestones.filter((m) => m.completed).length;
    const progress = Math.round((completed / project.milestones.length) * 100);
    const updated = get().projects.map((p) =>
      p.id === projectId ? { ...p, progress } : p
    );
    set({ projects: updated });
    storageSet('projects:all', updated);
  },
}));
