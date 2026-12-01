import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ListChecks,
  Plus,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import { Category, DayActivity, Task, TaskView } from '../types/todo';
import { formatFullDisplayDate, getGreeting } from '../utils/dateUtils';
import { EmptyStateIllustration } from './EmptyStateIllustration';
import { TaskRow } from './TaskRow';

interface DashboardViewProps {
  tasks: Task[];
  todaysTasks: Task[];
  categories: Category[];
  totalCount: number;
  completedCount: number;
  pendingCount: number;
  overdueCount: number;
  completionRate: number;
  weeklyActivity: DayActivity[];
  onQuickAddTask: (title: string) => void;
  onOpenNewTaskModal: () => void;
  onToggleComplete: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onNavigateView: (view: TaskView) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  todaysTasks,
  categories,
  totalCount,
  completedCount,
  pendingCount,
  overdueCount,
  completionRate,
  weeklyActivity,
  onQuickAddTask,
  onOpenNewTaskModal,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onNavigateView,
}) => {
  const [quickTitle, setQuickTitle] = useState('');
  const [quickError, setQuickError] = useState('');

  const now = new Date();
  const greeting = getGreeting(now);
  const { weekday, fullDate } = formatFullDisplayDate(now);

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const maxDailyCompleted = Math.max(3, ...weeklyActivity.map((d) => d.completedCount));
  const completedToday = weeklyActivity[weeklyActivity.length - 1]?.completedCount || 0;
  const weeklyTotal = weeklyActivity.reduce((sum, d) => sum + d.completedCount, 0);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickTitle.trim();
    if (!trimmed) {
      setQuickError('Enter a task title to add it to today.');
      return;
    }
    onQuickAddTask(trimmed);
    setQuickTitle('');
    setQuickError('');
  };

  return (
    <div className="space-y-6">
      {/* Greeting & Date Banner */}
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="text-sm font-medium text-sky-700 dark:text-sky-400">
            {weekday} · {fullDate}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-blue-950 sm:text-3xl dark:text-white text-balance">
            {greeting}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {pendingCount === 0
              ? 'You have no pending tasks remaining.'
              : `You have ${pendingCount} pending ${pendingCount === 1 ? 'task' : 'tasks'}${
                  overdueCount > 0 ? ` and ${overdueCount} overdue` : ''
                } to review.`}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewTaskModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-950 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Detailed Task</span>
        </button>
      </section>

      {/* Quick Add Input */}
      <section aria-label="Quick add task">
        <form
          onSubmit={handleQuickSubmit}
          className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex flex-1 items-center gap-3 px-2">
            <Plus className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <input
              type="text"
              value={quickTitle}
              onChange={(e) => {
                setQuickTitle(e.target.value);
                if (quickError) setQuickError('');
              }}
              placeholder="Quick add a task for today (e.g., Review lecture notes at 5pm)..."
              aria-label="Quick add task title"
              className="w-full bg-transparent py-1.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder-slate-500"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onOpenNewTaskModal}
              title="Open full task editor"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Options</span>
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0"
            >
              <span>Add Task</span>
            </button>
          </div>
        </form>
        {quickError && (
          <p role="alert" className="mt-1.5 px-2 text-xs text-red-600 dark:text-red-400">
            {quickError}
          </p>
        )}
      </section>

      {/* 4 KPI Stat Cards */}
      <section aria-label="Task statistics" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigateView('all')}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition-colors hover:border-sky-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-700"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Total Tasks
            </span>
            <ListChecks className="h-4 w-4 text-blue-950 dark:text-sky-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono-num text-3xl font-bold text-blue-950 dark:text-white">
            {totalCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateView('completed')}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition-colors hover:border-sky-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-700"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Completed
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono-num text-3xl font-bold text-slate-900 dark:text-white">
            {completedCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateView('pending')}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition-colors hover:border-sky-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-700"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Pending
            </span>
            <Clock className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono-num text-3xl font-bold text-slate-900 dark:text-white">
            {pendingCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateView('overdue')}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition-colors hover:border-red-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-red-800"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Overdue
            </span>
            <AlertCircle
              className={`h-4 w-4 ${
                overdueCount > 0 ? 'text-red-600 dark:text-red-400' : 'text-slate-400 dark:text-slate-500'
              }`}
              aria-hidden="true"
            />
          </div>
          <p
            className={`mt-3 font-mono-num text-3xl font-bold ${
              overdueCount > 0
                ? 'text-red-600 dark:text-red-400'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {overdueCount}
          </p>
        </button>
      </section>

      {/* Progress & Daily Productivity Tracker Row */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Completion Progress Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Overall Completion
              </h2>
              <span className="font-mono-num text-xl font-bold text-blue-950 dark:text-sky-400">
                {completionRate}%
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {completedCount} of {totalCount} {totalCount === 1 ? 'task' : 'tasks'} finished
            </p>

            <div
              className="mt-5 h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              role="progressbar"
              aria-valuenow={completionRate}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Task completion percentage"
            >
              <div
                className="h-full rounded-full bg-linear-to-r from-blue-950 to-sky-500 transition-all duration-300 dark:from-sky-600 dark:to-sky-400"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Completed Today</p>
              <p className="mt-0.5 font-mono-num text-lg font-semibold text-slate-900 dark:text-slate-100">
                {completedToday}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Last 7 Days</p>
              <p className="mt-0.5 font-mono-num text-lg font-semibold text-slate-900 dark:text-slate-100">
                {weeklyTotal}
              </p>
            </div>
          </div>
        </div>

        {/* 7-Day Daily Productivity Tracker */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Daily Productivity Tracker
              </h2>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                Tasks completed each day over the last 7 days
              </p>
            </div>
            <TrendingUp className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          </div>

          <div className="mt-6 flex h-36 items-end justify-between gap-2 sm:gap-4">
            {weeklyActivity.map((day) => {
              const heightPct = Math.round((day.completedCount / maxDailyCompleted) * 100);
              return (
                <div
                  key={day.dateStr}
                  className="flex flex-1 flex-col items-center gap-2"
                  title={`${day.label}: ${day.completedCount} completed`}
                >
                  <span className="font-mono-num text-xs font-medium text-slate-600 dark:text-slate-400">
                    {day.completedCount}
                  </span>
                  <div className="flex h-24 w-full max-w-10 items-end rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                    <div
                      className={`w-full rounded-md transition-all duration-300 ${
                        day.isToday
                          ? 'bg-blue-950 dark:bg-sky-400'
                          : day.completedCount > 0
                            ? 'bg-sky-500 dark:bg-sky-600'
                            : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                      style={{
                        height: day.completedCount > 0 ? `${Math.max(18, heightPct)}%` : '6px',
                      }}
                    />
                  </div>
                  <span
                    className={`text-xs ${
                      day.isToday
                        ? 'font-semibold text-blue-950 dark:text-sky-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {day.isToday ? 'Today' : day.shortDay}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Today's Tasks Section */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Today&apos;s Tasks
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Tasks scheduled for today · <span className="font-mono-num">{todaysTasks.length}</span> total
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateView('today')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 transition-colors hover:text-blue-950 dark:text-sky-400 dark:hover:text-sky-300 whitespace-nowrap shrink-0"
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {todaysTasks.length === 0 ? (
          <div className="p-4">
            <EmptyStateIllustration
              variant="caught-up"
              title="No tasks scheduled for today"
              description="Use the quick add bar above or schedule a task for today to keep your day organized."
              actionLabel="Add Task for Today"
              onAction={onOpenNewTaskModal}
            />
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {todaysTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                category={categoryMap.get(task.categoryId)}
                onToggleComplete={onToggleComplete}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
