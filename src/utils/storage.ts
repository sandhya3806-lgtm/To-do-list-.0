import { Category, Task, ThemeMode } from '../types/todo';
import { addDaysToDateString, toLocalDateString } from './dateUtils';

const TASKS_STORAGE_KEY = 'clearline_tasks_v1';
const CATEGORIES_STORAGE_KEY = 'clearline_categories_v1';
const THEME_STORAGE_KEY = 'clearline_theme_v1';
const INITIALIZED_STORAGE_KEY = 'clearline_initialized_v1';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'personal', name: 'Personal', color: '#0284C7', isDefault: true },
  { id: 'college', name: 'College', color: '#1E3A8A', isDefault: true },
  { id: 'projects', name: 'Projects', color: '#2563EB', isDefault: true },
  { id: 'work', name: 'Work', color: '#0F172A', isDefault: true },
  { id: 'shopping', name: 'Shopping', color: '#0D9488', isDefault: true },
  { id: 'other', name: 'Other', color: '#64748B', isDefault: true },
];

export const CATEGORY_COLOR_PALETTE: { label: string; value: string }[] = [
  { label: 'Navy', value: '#1E3A8A' },
  { label: 'Sky Blue', value: '#0284C7' },
  { label: 'Royal Blue', value: '#2563EB' },
  { label: 'Indigo', value: '#4F46E5' },
  { label: 'Teal', value: '#0D9488' },
  { label: 'Emerald', value: '#059669' },
  { label: 'Amber', value: '#D97706' },
  { label: 'Slate', value: '#475569' },
];

function createStarterTasks(): Task[] {
  const now = new Date();
  const today = toLocalDateString(now);
  const yesterday = addDaysToDateString(today, -1);
  const tomorrow = addDaysToDateString(today, 1);
  const threeDaysOut = addDaysToDateString(today, 3);
  const twoDaysAgoIso = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString();
  const yesterdayIso = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const todayIso = now.toISOString();

  return [
    {
      id: 'starter-1',
      title: 'Finalize Q4 product roadmap presentation',
      description: 'Review slide deck metrics and share updated milestone timeline with the design team.',
      dueDate: today,
      dueTime: '17:00',
      priority: 'High',
      categoryId: 'work',
      tags: ['presentation', 'planning'],
      completed: false,
      completedAt: null,
      createdAt: yesterdayIso,
      updatedAt: yesterdayIso,
    },
    {
      id: 'starter-2',
      title: 'Complete distributed systems reading notes',
      description: 'Summarize chapters 4 and 5 on consensus protocols before seminar.',
      dueDate: today,
      dueTime: '20:30',
      priority: 'Medium',
      categoryId: 'college',
      tags: ['study', 'reading'],
      completed: false,
      completedAt: null,
      createdAt: yesterdayIso,
      updatedAt: yesterdayIso,
    },
    {
      id: 'starter-3',
      title: 'Pick up desk lamp and notebook refills',
      description: 'Stop by stationery store on the way home.',
      dueDate: tomorrow,
      dueTime: '18:00',
      priority: 'Low',
      categoryId: 'shopping',
      tags: ['errands'],
      completed: false,
      completedAt: null,
      createdAt: todayIso,
    updatedAt: todayIso,
    },
    {
      id: 'starter-4',
      title: 'Submit monthly expense reimbursement',
      description: 'Upload travel and software receipts to the finance portal.',
      dueDate: yesterday,
      dueTime: '16:00',
      priority: 'High',
      categoryId: 'work',
      tags: ['finance'],
      completed: false,
      completedAt: null,
      createdAt: twoDaysAgoIso,
      updatedAt: twoDaysAgoIso,
    },
    {
      id: 'starter-5',
      title: 'Morning 5K run & stretch routine',
      description: 'Track pace and log recovery session.',
      dueDate: today,
      dueTime: '07:30',
      priority: 'Medium',
      categoryId: 'personal',
      tags: ['health'],
      completed: true,
      completedAt: todayIso,
      createdAt: yesterdayIso,
      updatedAt: todayIso,
    },
    {
      id: 'starter-6',
      title: 'Refactor portfolio project deployment pipeline',
      description: 'Verify TypeScript build checks and preview deployment configuration.',
      dueDate: threeDaysOut,
      dueTime: '15:00',
      priority: 'Medium',
      categoryId: 'projects',
      tags: ['engineering', 'ci'],
      completed: false,
      completedAt: null,
      createdAt: todayIso,
      updatedAt: todayIso,
    },
  ];
}

export function loadTasks(): Task[] {
  try {
    const initialized = localStorage.getItem(INITIALIZED_STORAGE_KEY);
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);

    if (!initialized && !raw) {
      const starters = createStarterTasks();
      localStorage.setItem(INITIALIZED_STORAGE_KEY, 'true');
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(starters));
      return starters;
    }

    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(INITIALIZED_STORAGE_KEY, 'true');
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadCategories(): Category[] {
  try {
    const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(DEFAULT_CATEGORIES));
      return DEFAULT_CATEGORIES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_CATEGORIES;
    }
    // Ensure all 6 defaults are present if missing
    const existingIds = new Set(parsed.map((c: Category) => c.id));
    const merged = [...parsed];
    for (const def of DEFAULT_CATEGORIES) {
      if (!existingIds.has(def.id)) {
        merged.push(def);
      }
    }
    return merged;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function saveCategories(categories: Category[]): void {
  try {
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota errors gracefully
  }
}
