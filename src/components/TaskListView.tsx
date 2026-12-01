import React from 'react';
import { ArrowUpDown, Plus, Search, X } from 'lucide-react';
import { Category, Priority, SortOption, Task, TaskView } from '../types/todo';
import { EmptyStateIllustration } from './EmptyStateIllustration';
import { TaskRow } from './TaskRow';

interface TaskListViewProps {
  activeView: Exclude<TaskView, 'dashboard' | 'calendar'>;
  tasks: Task[];
  categories: Category[];
  searchQuery: string;
  priorityFilter: Priority | 'All';
  selectedCategoryId: string | null;
  selectedTag: string | null;
  sortBy: SortOption;
  onSearchChange: (q: string) => void;
  onPriorityFilterChange: (priority: Priority | 'All') => void;
  onCategoryFilterChange: (categoryId: string | null) => void;
  onTagFilterChange: (tag: string | null) => void;
  onSortChange: (sort: SortOption) => void;
  onResetFilters: () => void;
  onOpenNewTaskModal: () => void;
  onToggleComplete: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
}

const VIEW_METADATA: Record<
  Exclude<TaskView, 'dashboard' | 'calendar'>,
  { title: string; subtitle: string; emptyTitle: string; emptyDescription: string }
> = {
  all: {
    title: 'All Tasks',
    subtitle: 'Complete overview of every task across all categories',
    emptyTitle: 'No tasks yet',
    emptyDescription: 'Create your first task to start organizing your schedule and priorities.',
  },
  today: {
    title: "Today's Tasks",
    subtitle: 'Tasks due today across your workspace',
    emptyTitle: 'Nothing due today',
    emptyDescription: 'Enjoy the breathing room or add a task scheduled for today.',
  },
  upcoming: {
    title: 'Upcoming Tasks',
    subtitle: 'Pending tasks scheduled for tomorrow and beyond',
    emptyTitle: 'No upcoming tasks',
    emptyDescription: 'Tasks with future due dates will appear here automatically.',
  },
  pending: {
    title: 'Pending Tasks',
    subtitle: 'All unfinished tasks waiting for completion',
    emptyTitle: 'Zero pending tasks',
    emptyDescription: 'Every task in this view has been marked completed.',
  },
  completed: {
    title: 'Completed Tasks',
    subtitle: 'Finished tasks archived with completion history',
    emptyTitle: 'No completed tasks yet',
    emptyDescription: 'Check off tasks as you finish them to build your completion history.',
  },
  overdue: {
    title: 'Overdue Tasks',
    subtitle: 'Pending tasks whose due date or time has passed',
    emptyTitle: 'No overdue tasks',
    emptyDescription: 'Great job staying on top of your deadlines.',
  },
};

export const TaskListView: React.FC<TaskListViewProps> = ({
  activeView,
  tasks,
  categories,
  searchQuery,
  priorityFilter,
  selectedCategoryId,
  selectedTag,
  sortBy,
  onSearchChange,
  onPriorityFilterChange,
  onCategoryFilterChange,
  onTagFilterChange,
  onSortChange,
  onResetFilters,
  onOpenNewTaskModal,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
}) => {
  const meta = VIEW_METADATA[activeView];
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const activeCategory = selectedCategoryId ? categoryMap.get(selectedCategoryId) : null;

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    priorityFilter !== 'All' ||
    selectedCategoryId !== null ||
    selectedTag !== null;

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-blue-950 dark:text-white">
            {activeCategory ? `${activeCategory.name} · ${meta.title}` : meta.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {meta.subtitle} · <span className="font-mono-num font-medium">{tasks.length}</span>{' '}
            {tasks.length === 1 ? 'task' : 'tasks'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewTaskModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-950 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Task</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by title, description, category, or #tag..."
              aria-label="Search tasks"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-9 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:bg-slate-800"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Priority Filter Segmented Buttons */}
          <div
            role="group"
            aria-label="Filter by priority"
            className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
          >
            {(['All', 'High', 'Medium', 'Low'] as const).map((p) => {
              const active = priorityFilter === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPriorityFilterChange(p)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-blue-950 shadow-xs dark:bg-slate-900 dark:text-sky-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-3">
            {/* Category Filter */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="filter-category"
                className="text-xs font-medium text-slate-500 dark:text-slate-400"
              >
                Category:
              </label>
              <select
                id="filter-category"
                value={selectedCategoryId || 'all'}
                onChange={(e) =>
                  onCategoryFilterChange(e.target.value === 'all' ? null : e.target.value)
                }
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedTag && (
              <button
                type="button"
                onClick={() => onTagFilterChange(null)}
                className="inline-flex items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
              >
                <span>Tag: #{selectedTag}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="text-xs font-medium text-slate-500 underline-offset-2 hover:text-slate-800 hover:underline dark:text-slate-400 dark:hover:text-slate-200"
              >
                Reset filters
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <label htmlFor="sort-tasks" className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Sort:
            </label>
            <select
              id="sort-tasks"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="dueDate">Due Date</option>
              <option value="priority">Priority (High to Low)</option>
              <option value="createdAt">Newest First</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task List or Empty State */}
      {tasks.length === 0 ? (
        hasActiveFilters ? (
          <EmptyStateIllustration
            variant="search"
            title="No matching tasks found"
            description="Try adjusting your search query, priority filter, or category selection."
            actionLabel="Clear All Filters"
            onAction={onResetFilters}
          />
        ) : (
          <EmptyStateIllustration
            variant={activeView === 'overdue' || activeView === 'pending' ? 'caught-up' : 'tasks'}
            title={meta.emptyTitle}
            description={meta.emptyDescription}
            actionLabel={activeView === 'completed' || activeView === 'overdue' ? undefined : 'New Task'}
            onAction={
              activeView === 'completed' || activeView === 'overdue' ? undefined : onOpenNewTaskModal
            }
          />
        )
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs divide-y divide-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800">
          {tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              category={categoryMap.get(task.categoryId)}
              onToggleComplete={onToggleComplete}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onTagClick={(tag) => onTagFilterChange(selectedTag === tag ? null : tag)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
