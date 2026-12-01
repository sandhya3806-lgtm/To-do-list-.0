export type Priority = 'High' | 'Medium' | 'Low';

export type TaskView =
  | 'dashboard'
  | 'all'
  | 'today'
  | 'upcoming'
  | 'pending'
  | 'completed'
  | 'overdue'
  | 'calendar';

export type SortOption = 'dueDate' | 'priority' | 'createdAt' | 'title';

export type ThemeMode = 'light' | 'dark';

export interface Category {
  id: string;
  name: string;
  color: string;
  isDefault: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD or ''
  dueTime: string; // HH:mm or ''
  priority: Priority;
  categoryId: string;
  tags: string[];
  completed: boolean;
  completedAt: string | null; // ISO timestamp when completed
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface TaskFormData {
  title: string;
  description: string;
  dueDate: string;
  dueTime: string;
  priority: Priority;
  categoryId: string;
  tags: string[];
}

export interface DayActivity {
  dateStr: string;
  shortDay: string;
  label: string;
  completedCount: number;
  isToday: boolean;
}
