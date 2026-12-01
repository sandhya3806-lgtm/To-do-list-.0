import React from 'react';
import {
  AlertCircle,
  Calendar as CalendarIcon,
  CalendarClock,
  CheckCircle2,
  CircleDot,
  FolderPlus,
  Inbox,
  LayoutDashboard,
  ListTodo,
  Sun,
  X,
} from 'lucide-react';
import { Category, TaskView } from '../types/todo';

interface ViewCounts {
  all: number;
  today: number;
  upcoming: number;
  pending: number;
  completed: number;
  overdue: number;
}

interface SidebarProps {
  activeView: TaskView;
  selectedCategoryId: string | null;
  categories: Category[];
  viewCounts: ViewCounts;
  categoryCounts: Record<string, number>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectView: (view: TaskView) => void;
  onSelectCategory: (categoryId: string | null) => void;
  onOpenCategoryModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  selectedCategoryId,
  categories,
  viewCounts,
  categoryCounts,
  mobileOpen,
  onCloseMobile,
  onSelectView,
  onSelectCategory,
  onOpenCategoryModal,
}) => {
  const navItems: {
    id: TaskView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
    tone?: 'danger';
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'all', label: 'All Tasks', icon: ListTodo, count: viewCounts.all },
    { id: 'today', label: "Today's Tasks", icon: Sun, count: viewCounts.today },
    { id: 'upcoming', label: 'Upcoming Tasks', icon: CalendarClock, count: viewCounts.upcoming },
    { id: 'pending', label: 'Pending Tasks', icon: CircleDot, count: viewCounts.pending },
    { id: 'completed', label: 'Completed Tasks', icon: CheckCircle2, count: viewCounts.completed },
    {
      id: 'overdue',
      label: 'Overdue Tasks',
      icon: AlertCircle,
      count: viewCounts.overdue,
      tone: viewCounts.overdue > 0 ? 'danger' : undefined,
    },
    { id: 'calendar', label: 'Calendar View', icon: CalendarIcon },
  ];

  const handleNavClick = (view: TaskView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const handleCategoryClick = (categoryId: string | null) => {
    onSelectCategory(categoryId);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-slate-900">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-sky-500 rounded-lg"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-950 text-sky-300 dark:bg-sky-500 dark:text-slate-950">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12.5L9.5 17L19 7.5" />
            </svg>
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-blue-950 dark:text-white whitespace-nowrap">
            Clearline
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Scrollable Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <nav aria-label="Task views" className="space-y-1">
          <p className="px-3 pb-1.5 text-xs font-semibold tracking-wide text-slate-400 dark:text-slate-500">
            Workspace
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id && selectedCategoryId === null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-sky-50 text-blue-950 dark:bg-sky-950/60 dark:text-sky-300'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive
                        ? 'text-sky-600 dark:text-sky-400'
                        : item.tone === 'danger'
                          ? 'text-red-500 dark:text-red-400'
                          : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`font-mono-num text-xs ${
                      item.tone === 'danger'
                        ? 'font-semibold text-red-600 dark:text-red-400'
                        : isActive
                          ? 'font-semibold text-blue-950 dark:text-sky-300'
                          : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div>
          <div className="flex items-center justify-between px-3 pb-1.5">
            <p className="text-xs font-semibold tracking-wide text-slate-400 dark:text-slate-500">
              Categories
            </p>
            <button
              type="button"
              onClick={onOpenCategoryModal}
              aria-label="Create or manage categories"
              title="Create or manage categories"
              className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-blue-950 dark:hover:bg-slate-800 dark:hover:text-sky-300"
            >
              <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-1">
            <button
              type="button"
              onClick={() => handleCategoryClick(null)}
              className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                selectedCategoryId === null && activeView === 'all'
                  ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Inbox className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                <span className="truncate">All Categories</span>
              </span>
              <span className="font-mono-num text-xs text-slate-400 dark:text-slate-500">
                {viewCounts.all}
              </span>
            </button>

            {categories.map((cat) => {
              const isSelected = selectedCategoryId === cat.id;
              const count = categoryCounts[cat.id] || 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                    isSelected
                      ? 'bg-sky-50 text-blue-950 dark:bg-sky-950/60 dark:text-sky-300'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-xs"
                      style={{ backgroundColor: cat.color }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{cat.name}</span>
                  </span>
                  <span
                    className={`font-mono-num text-xs ${
                      isSelected
                        ? 'font-semibold text-blue-950 dark:text-sky-300'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Category Action */}
      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            onOpenCategoryModal();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <FolderPlus className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          <span>New Category</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 lg:block dark:border-slate-800">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-slate-200 shadow-xl dark:border-slate-800">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
