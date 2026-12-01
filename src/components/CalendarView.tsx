import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Category, Task } from '../types/todo';
import {
  getMonthCalendarCells,
  isTaskOverdue,
  parseLocalDate,
  toLocalDateString,
} from '../utils/dateUtils';
import { EmptyStateIllustration } from './EmptyStateIllustration';
import { TaskRow } from './TaskRow';

interface CalendarViewProps {
  tasks: Task[];
  categories: Category[];
  onOpenNewTaskForDate: (dateStr: string) => void;
  onToggleComplete: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  categories,
  onOpenNewTaskForDate,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
}) => {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDateStr, setSelectedDateStr] = useState(toLocalDateString(now));

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      if (!task.dueDate) continue;
      const existing = map.get(task.dueDate) || [];
      existing.push(task);
      map.set(task.dueDate, existing);
    }
    return map;
  }, [tasks]);

  const cells = useMemo(
    () => getMonthCalendarCells(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const selectedDateTasks = tasksByDate.get(selectedDateStr) || [];
  const selectedDateFormatted = useMemo(() => {
    const parsed = parseLocalDate(selectedDateStr);
    if (!parsed) return selectedDateStr;
    return parsed.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, [selectedDateStr]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    const today = new Date();
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedDateStr(toLocalDateString(today));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-blue-950 dark:text-white">
            Calendar View
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Select any date to inspect scheduled tasks or add new deadlines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="min-w-36 text-center font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleGoToday}
            className="ml-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Today
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Monthly Grid */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs xl:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2.5 text-center text-xs font-semibold text-slate-500 dark:text-slate-400"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800">
            {cells.map((cell) => {
              const dayTasks = tasksByDate.get(cell.dateStr) || [];
              const pendingCount = dayTasks.filter((t) => !t.completed).length;
              const hasOverdue = dayTasks.some((t) => isTaskOverdue(t));
              const isSelected = selectedDateStr === cell.dateStr;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDateStr(cell.dateStr)}
                  className={`flex min-h-20 flex-col justify-between p-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sky-500 ${
                    isSelected
                      ? 'bg-sky-50/90 dark:bg-sky-950/50'
                      : cell.isCurrentMonth
                        ? 'bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800/60'
                        : 'bg-slate-50/60 text-slate-400 hover:bg-slate-100/60 dark:bg-slate-950/50 dark:text-slate-600'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono-num text-xs font-medium ${
                        cell.isToday
                          ? 'bg-blue-950 text-white dark:bg-sky-500 dark:text-slate-950'
                          : isSelected
                            ? 'font-bold text-blue-950 dark:text-sky-300'
                            : cell.isCurrentMonth
                              ? 'text-slate-700 dark:text-slate-300'
                              : 'text-slate-400 dark:text-slate-600'
                      }`}
                    >
                      {cell.dayNumber}
                    </span>

                    {dayTasks.length > 0 && (
                      <span
                        className={`font-mono-num text-[11px] font-medium ${
                          hasOverdue
                            ? 'text-red-600 dark:text-red-400'
                            : pendingCount > 0
                              ? 'text-sky-700 dark:text-sky-400'
                              : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {dayTasks.length}
                      </span>
                    )}
                  </div>

                  {dayTasks.length > 0 && (
                    <div className="mt-1.5 space-y-1">
                      {dayTasks.slice(0, 2).map((t) => (
                        <p
                          key={t.id}
                          className={`truncate text-[11px] leading-tight ${
                            t.completed
                              ? 'text-slate-400 line-through dark:text-slate-500'
                              : isTaskOverdue(t)
                                ? 'font-medium text-red-600 dark:text-red-400'
                                : 'font-medium text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {t.title}
                        </p>
                      ))}
                      {dayTasks.length > 2 && (
                        <p className="text-[10px] text-slate-400 dark:text-slate-500">
                          +{dayTasks.length - 2} more
                        </p>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Agenda */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-xs xl:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <div className="min-w-0">
              <h2 className="truncate font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {selectedDateFormatted}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono-num">{selectedDateTasks.length}</span>{' '}
                {selectedDateTasks.length === 1 ? 'task scheduled' : 'tasks scheduled'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenNewTaskForDate(selectedDateStr)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-950 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-900 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Task</span>
            </button>
          </div>

          <div className="flex-1">
            {selectedDateTasks.length === 0 ? (
              <div className="p-4">
                <EmptyStateIllustration
                  variant="calendar"
                  title="No tasks on this date"
                  description="Pick another date on the calendar or schedule a new task for this day."
                  actionLabel="Schedule Task"
                  onAction={() => onOpenNewTaskForDate(selectedDateStr)}
                />
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {selectedDateTasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    category={categoryMap.get(task.categoryId)}
                    onToggleComplete={onToggleComplete}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                    compact
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
