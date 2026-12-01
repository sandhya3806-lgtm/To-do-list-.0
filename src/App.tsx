import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Bell, Menu, Moon, Plus, Sun } from 'lucide-react';
import { CalendarView } from './components/CalendarView';
import { CategoryModal } from './components/CategoryModal';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { DashboardView } from './components/DashboardView';
import { NotificationsPopover } from './components/NotificationsPopover';
import { Sidebar } from './components/Sidebar';
import { TaskListView } from './components/TaskListView';
import { TaskModal } from './components/TaskModal';
import {
  Category,
  Priority,
  SortOption,
  Task,
  TaskFormData,
  TaskView,
  ThemeMode,
} from './types/todo';
import {
  getLast7DaysActivity,
  isTaskDueSoon,
  isTaskDueToday,
  isTaskOverdue,
  isTaskUpcoming,
  parseTaskDueDateTime,
  toLocalDateString,
} from './utils/dateUtils';
import {
  loadCategories,
  loadTasks,
  loadTheme,
  saveCategories,
  saveTasks,
  saveTheme,
} from './utils/storage';

const PRIORITY_WEIGHT: Record<Priority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [categories, setCategories] = useState<Category[]>(() => loadCategories());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());

  const [activeView, setActiveView] = useState<TaskView>('dashboard');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Modals
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalDefaultDate, setModalDefaultDate] = useState('');
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Periodic minute tick so overdue checks stay live
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [notifiedTaskIds, setNotifiedTaskIds] = useState<Set<string>>(() => new Set());
  const [browserNotifPermission, setBrowserNotifPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  // Sync theme to <html> class & localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Persist tasks & categories automatically
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveCategories(categories);
  }, [categories]);

  // Update clock every 60s
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowTick(Date.now());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const now = useMemo(() => new Date(nowTick), [nowTick]);

  // Core computed metrics
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const overdue = tasks.filter((t) => isTaskOverdue(t, now)).length;
    const today = tasks.filter((t) => isTaskDueToday(t, now)).length;
    const upcoming = tasks.filter((t) => isTaskUpcoming(t, now)).length;
    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

    return { total, completed, pending, overdue, today, upcoming, completionRate };
  }, [tasks, now]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of categories) {
      counts[cat.id] = 0;
    }
    for (const task of tasks) {
      counts[task.categoryId] = (counts[task.categoryId] || 0) + 1;
    }
    return counts;
  }, [tasks, categories]);

  const weeklyActivity = useMemo(() => getLast7DaysActivity(tasks, now), [tasks, now]);

  // Deadline alerts (overdue or due within 24 hours)
  const alertTasks = useMemo(() => {
    return tasks
      .filter((t) => isTaskOverdue(t, now) || isTaskDueSoon(t, now, 24))
      .sort((a, b) => {
        const aOver = isTaskOverdue(a, now) ? 0 : 1;
        const bOver = isTaskOverdue(b, now) ? 0 : 1;
        if (aOver !== bOver) return aOver - bOver;
        const aTime = parseTaskDueDateTime(a.dueDate, a.dueTime)?.getTime() ?? Infinity;
        const bTime = parseTaskDueDateTime(b.dueDate, b.dueTime)?.getTime() ?? Infinity;
        return aTime - bTime;
      });
  }, [tasks, now]);

  // Fire browser notification if user opted in
  useEffect(() => {
    if (browserNotifPermission !== 'granted') return;
    const freshAlerts = alertTasks.filter((t) => !notifiedTaskIds.has(t.id));
    if (freshAlerts.length === 0) return;

    const nextNotified = new Set(notifiedTaskIds);
    for (const task of freshAlerts.slice(0, 3)) {
      nextNotified.add(task.id);
      try {
        new Notification(
          isTaskOverdue(task, now) ? 'Overdue Task Reminder' : 'Upcoming Task Deadline',
          {
            body: task.title,
          },
        );
      } catch {
        // Ignore browser notification errors in restricted contexts
      }
    }
    setNotifiedTaskIds(nextNotified);
  }, [alertTasks, browserNotifPermission, notifiedTaskIds, now]);

  const handleRequestBrowserPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setBrowserNotifPermission('unsupported');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setBrowserNotifPermission(result);
      if (result === 'granted') {
        showToast('Desktop deadline notifications enabled.');
      }
    } catch {
      // Ignore permission rejection errors
    }
  };

  // Today's tasks for Dashboard (pending first, then completed)
  const todaysTasks = useMemo(() => {
    return tasks
      .filter((t) => isTaskDueToday(t, now))
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      });
  }, [tasks, now]);

  // Filtered & sorted tasks for TaskListView
  const filteredTasks = useMemo(() => {
    const categoryNameMap = new Map(categories.map((c) => [c.id, c.name.toLowerCase()]));
    const q = searchQuery.trim().toLowerCase();

    const list = tasks.filter((task) => {
      // View filter
      if (activeView === 'today' && !isTaskDueToday(task, now)) return false;
      if (activeView === 'upcoming' && !isTaskUpcoming(task, now)) return false;
      if (activeView === 'pending' && task.completed) return false;
      if (activeView === 'completed' && !task.completed) return false;
      if (activeView === 'overdue' && !isTaskOverdue(task, now)) return false;

      // Category filter
      if (selectedCategoryId && task.categoryId !== selectedCategoryId) return false;

      // Priority filter
      if (priorityFilter !== 'All' && task.priority !== priorityFilter) return false;

      // Tag filter
      if (selectedTag && !task.tags.includes(selectedTag)) return false;

      // Search query
      if (q) {
        const catName = categoryNameMap.get(task.categoryId) || '';
        const matchesTitle = task.title.toLowerCase().includes(q);
        const matchesDesc = task.description.toLowerCase().includes(q);
        const matchesCat = catName.includes(q);
        const matchesTag = task.tags.some((tag) => tag.toLowerCase().includes(q));
        if (!matchesTitle && !matchesDesc && !matchesCat && !matchesTag) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'dueDate') {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        const aTime = parseTaskDueDateTime(a.dueDate, a.dueTime)?.getTime() ?? Number.MAX_SAFE_INTEGER;
        const bTime = parseTaskDueDateTime(b.dueDate, b.dueTime)?.getTime() ?? Number.MAX_SAFE_INTEGER;
        if (aTime !== bTime) return aTime - bTime;
        return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      }
      if (sortBy === 'priority') {
        const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (diff !== 0) return diff;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [
    tasks,
    categories,
    activeView,
    selectedCategoryId,
    priorityFilter,
    selectedTag,
    searchQuery,
    sortBy,
    now,
  ]);

  // Handlers
  const handleQuickAddTask = (title: string) => {
    const timestamp = new Date().toISOString();
    const newTask: Task = {
      id: generateId('task'),
      title,
      description: '',
      dueDate: toLocalDateString(),
      dueTime: '',
      priority: 'Medium',
      categoryId: selectedCategoryId || 'personal',
      tags: [],
      completed: false,
      completedAt: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    setTasks((prev) => [newTask, ...prev]);
    showToast('Task added for today.');
  };

  const handleSaveTask = (data: TaskFormData, existingId?: string) => {
    const timestamp = new Date().toISOString();
    if (existingId) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === existingId
            ? {
                ...t,
                ...data,
                updatedAt: timestamp,
              }
            : t,
        ),
      );
      showToast('Task updated.');
    } else {
      const newTask: Task = {
        id: generateId('task'),
        ...data,
        completed: false,
        completedAt: null,
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      setTasks((prev) => [newTask, ...prev]);
      showToast('Task created.');
    }
  };

  const handleToggleComplete = (taskId: string) => {
    const timestamp = new Date().toISOString();
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const nextCompleted = !t.completed;
        return {
          ...t,
          completed: nextCompleted,
          completedAt: nextCompleted ? timestamp : null,
          updatedAt: timestamp,
        };
      }),
    );
  };

  const handleConfirmDeleteTask = () => {
    if (!taskToDelete) return;
    setTasks((prev) => prev.filter((t) => t.id !== taskToDelete.id));
    setTaskToDelete(null);
    showToast('Task deleted.');
  };

  const handleAddCategory = (name: string, color: string) => {
    const newCat: Category = {
      id: generateId('cat'),
      name,
      color,
      isDefault: false,
    };
    setCategories((prev) => [...prev, newCat]);
    showToast(`Category "${name}" added.`);
  };

  const handleConfirmDeleteCategory = () => {
    if (!categoryToDelete) return;
    // Reassign tasks in this category to 'other' so no task is orphaned
    setTasks((prev) =>
      prev.map((t) =>
        t.categoryId === categoryToDelete.id ? { ...t, categoryId: 'other' } : t,
      ),
    );
    setCategories((prev) => prev.filter((c) => c.id !== categoryToDelete.id));
    if (selectedCategoryId === categoryToDelete.id) {
      setSelectedCategoryId(null);
    }
    showToast(`Category "${categoryToDelete.name}" removed.`);
    setCategoryToDelete(null);
  };

  const handleSelectView = (view: TaskView) => {
    setActiveView(view);
    setSelectedCategoryId(null);
  };

  const handleSelectCategory = (categoryId: string | null) => {
    setSelectedCategoryId(categoryId);
    if (activeView === 'dashboard' || activeView === 'calendar') {
      setActiveView('all');
    }
  };

  const handleOpenNewTask = (dateStr = '') => {
    setEditingTask(null);
    setModalDefaultDate(dateStr);
    setTaskModalOpen(true);
  };

  const handleOpenEditTask = (task: Task) => {
    setEditingTask(task);
    setModalDefaultDate('');
    setTaskModalOpen(true);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setPriorityFilter('All');
    setSelectedCategoryId(null);
    setSelectedTag(null);
  };

  const currentBreadcrumb = useMemo(() => {
    const viewLabels: Record<TaskView, string> = {
      dashboard: 'Dashboard',
      all: 'All Tasks',
      today: "Today's Tasks",
      upcoming: 'Upcoming Tasks',
      pending: 'Pending Tasks',
      completed: 'Completed Tasks',
      overdue: 'Overdue Tasks',
      calendar: 'Calendar View',
    };
    if (selectedCategoryId) {
      const cat = categories.find((c) => c.id === selectedCategoryId);
      return `${cat?.name || 'Category'} / ${viewLabels[activeView]}`;
    }
    return viewLabels[activeView];
  }, [activeView, selectedCategoryId, categories]);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        activeView={activeView}
        selectedCategoryId={selectedCategoryId}
        categories={categories}
        viewCounts={{
          all: stats.total,
          today: stats.today,
          upcoming: stats.upcoming,
          pending: stats.pending,
          completed: stats.completed,
          overdue: stats.overdue,
        }}
        categoryCounts={categoryCounts}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectView={handleSelectView}
        onSelectCategory={handleSelectCategory}
        onOpenCategoryModal={() => setCategoryModalOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden font-medium text-slate-400 sm:inline dark:text-slate-500">
                Workspace
              </span>
              <span className="hidden text-slate-300 sm:inline dark:text-slate-700">/</span>
              <span className="truncate font-display font-semibold text-slate-900 dark:text-slate-100">
                {currentBreadcrumb}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                aria-label={`Deadline notifications (${alertTasks.length})`}
                aria-expanded={notificationsOpen}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-blue-950 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {alertTasks.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 font-mono-num text-[10px] font-bold text-white">
                    {alertTasks.length > 9 ? '9+' : alertTasks.length}
                  </span>
                )}
              </button>

              <NotificationsPopover
                isOpen={notificationsOpen}
                alertTasks={alertTasks}
                browserNotifPermission={browserNotifPermission}
                onRequestBrowserPermission={handleRequestBrowserPermission}
                onToggleComplete={handleToggleComplete}
                onSelectTask={handleOpenEditTask}
                onClose={() => setNotificationsOpen(false)}
              />
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-blue-950 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
              )}
            </button>

            {/* Primary Action */}
            <button
              type="button"
              onClick={() => handleOpenNewTask(activeView === 'today' ? toLocalDateString() : '')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-950 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">New Task</span>
              <span className="sm:hidden">Add</span>
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeView === 'dashboard' && selectedCategoryId === null ? (
            <DashboardView
              tasks={tasks}
              todaysTasks={todaysTasks}
              categories={categories}
              totalCount={stats.total}
              completedCount={stats.completed}
              pendingCount={stats.pending}
              overdueCount={stats.overdue}
              completionRate={stats.completionRate}
              weeklyActivity={weeklyActivity}
              onQuickAddTask={handleQuickAddTask}
              onOpenNewTaskModal={() => handleOpenNewTask(toLocalDateString())}
              onToggleComplete={handleToggleComplete}
              onEditTask={handleOpenEditTask}
              onDeleteTask={(task) => setTaskToDelete(task)}
              onNavigateView={handleSelectView}
            />
          ) : activeView === 'calendar' && selectedCategoryId === null ? (
            <CalendarView
              tasks={tasks}
              categories={categories}
              onOpenNewTaskForDate={(dateStr) => handleOpenNewTask(dateStr)}
              onToggleComplete={handleToggleComplete}
              onEditTask={handleOpenEditTask}
              onDeleteTask={(task) => setTaskToDelete(task)}
            />
          ) : (
            <TaskListView
              activeView={
                activeView === 'dashboard' || activeView === 'calendar' ? 'all' : activeView
              }
              tasks={filteredTasks}
              categories={categories}
              searchQuery={searchQuery}
              priorityFilter={priorityFilter}
              selectedCategoryId={selectedCategoryId}
              selectedTag={selectedTag}
              sortBy={sortBy}
              onSearchChange={setSearchQuery}
              onPriorityFilterChange={setPriorityFilter}
              onCategoryFilterChange={setSelectedCategoryId}
              onTagFilterChange={setSelectedTag}
              onSortChange={setSortBy}
              onResetFilters={handleResetFilters}
              onOpenNewTaskModal={() =>
                handleOpenNewTask(activeView === 'today' ? toLocalDateString() : '')
              }
              onToggleComplete={handleToggleComplete}
              onEditTask={handleOpenEditTask}
              onDeleteTask={(task) => setTaskToDelete(task)}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <TaskModal
        isOpen={taskModalOpen}
        editingTask={editingTask}
        categories={categories}
        defaultDate={modalDefaultDate}
        defaultCategoryId={selectedCategoryId || 'personal'}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
      />

      <CategoryModal
        isOpen={categoryModalOpen}
        categories={categories}
        onClose={() => setCategoryModalOpen(false)}
        onAddCategory={handleAddCategory}
        onDeleteCategory={(cat) => setCategoryToDelete(cat)}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(taskToDelete)}
        title="Delete this task?"
        description={
          taskToDelete
            ? `"${taskToDelete.title}" will be permanently removed from your task list.`
            : ''
        }
        confirmLabel="Delete Task"
        onCancel={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDeleteTask}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(categoryToDelete)}
        title="Delete custom category?"
        description={
          categoryToDelete
            ? `Any tasks assigned to "${categoryToDelete.name}" will be moved to "Other".`
            : ''
        }
        confirmLabel="Delete Category"
        onCancel={() => setCategoryToDelete(null)}
        onConfirm={handleConfirmDeleteCategory}
      />

      {/* Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-slate-200 bg-blue-950 px-4 py-2.5 text-sm font-medium text-white shadow-lg dark:border-slate-700 dark:bg-slate-800"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
