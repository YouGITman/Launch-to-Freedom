export type Theme = 'dark' | 'light' | 'system';

export interface UserProfile {
  name: string;
  onboarded: boolean;
  createdAt: string;
}

export interface UserSettings {
  theme: Theme;
  aiDials: AIDials;
  dailyReminderTime: string;
  weeklyReviewDay: number;
  weeklyReviewTime: string;
  deadlineAlertDays: number;
}

export interface AIDials {
  challengeLevel: number;
  suggestionStyle: number;
  communication: number;
  proactivity: number;
  motivationTone: number;
}

export type DomainColourKey =
  | 'family'
  | 'career'
  | 'finance'
  | 'hustle'
  | 'health'
  | 'hobbies'
  | 'growth'
  | 'secret';

export interface Domain {
  id: string;
  name: string;
  colourKey: DomainColourKey;
  icon: string;
  order: number;
  description: string;
  isVault: boolean;
  createdAt: string;
}

export type CompassQuadrant = 'north-star' | 'momentum' | 'maintenance' | 'reconsider';

export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type ProjectStatus = 'not-started' | 'in-progress' | 'blocked' | 'complete';
export type ItemLevel = 'capture' | 'task' | 'milestone' | 'project' | 'goal' | 'vision';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  domainId: string;
  projectId?: string;
  quadrant?: CompassQuadrant;
  dueDate?: string;
  timeEstimate?: number;
  level: ItemLevel;
  order: number;
  completedAt?: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  title: string;
  targetDate: string;
  completed: boolean;
  completedAt?: string;
  tasks: string[];
}

export interface Project {
  id: string;
  title: string;
  description?: string;
  domainId: string;
  status: ProjectStatus;
  deadline: string;
  milestones: Milestone[];
  progress: number;
  level: ItemLevel;
  notes?: string;
  createdAt: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  domainId: string;
  deadline: string;
  milestones: Milestone[];
  progress: number;
  createdAt: string;
}

export interface CaptureItem {
  id: string;
  rawText: string;
  createdAt: string;
  processed: boolean;
}

export interface WeeklyReview {
  id: string;
  weekOf: string;
  domainScores: Record<string, number>;
  wentWell: string;
  needsAttention: string;
  nextIntention: string;
  aiReflection?: string;
  createdAt: string;
}

export interface VaultData {
  pinHash: string | null;
  goals: Goal[];
  projects: Project[];
  tasks: Task[];
  notes: string;
}

export type OnboardingStep = 'welcome' | 'name' | 'domains' | 'ai-dials' | 'vault-pin' | 'ready';
