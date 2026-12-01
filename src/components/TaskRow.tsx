import React from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  Flag,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Category, Task } from '../types/todo';
import { formatTaskDueLabel, isTaskDueSoon, isTaskOverdue } from '../utils/dateUtils';

interface TaskRowProps {
  task: Task;
  category?: Category;
  onToggleComplete: (taskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onTagClick?: (tag: string) => void;
  compact?: boolean;
}

export const TaskRow: React.FC<TaskRowProps> = ({
  task,
  category,
  onToggleComplete,
  onEdit,
  onDelete,
  onTagClick,
  compact = false,
}) => {
  const overdue = isTaskOverdue(task);
  const dueSoon = isTaskDueSoon(task);
  const dueLabel = formatTaskDueLabel(task.dueDate, task.dueTime);

  const priorityTone =
    task.priority === 'High'
      ? 'text-red-600 dark:text-red-400 font-medium'
      : task.priority === 'Medium'
        ? 'text-amber-600 dark:text-amber-400 font-medium'
        : 'text-slate-500 dark:text-slate-400';

  return (
    <div
      className={`group flex items-start gap-3 transition-colors duration-150 ${
        compact ? 'px-4 py-3' : 'px-5 py-4'
      } hover:bg-slate-50/90 dark:hover:bg-slate-800/50`}
    >
      <button
        type="button"
        onClick={() => onToggleComplete(task.id)}
        aria-label={task.completed ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`}
        aria-pressed={task.completed}
        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
      >
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-md border transition-all duration-150 ${
            task.completed
              ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950'
              : overdue
                ? 'border-red-400 bg-white hover:border-red-500 dark:border-red-500/70 dark:bg-slate-900'
                : 'border-slate-300 bg-white group-hover:border-sky-500 dark:border-slate-600 dark:bg-slate-900 dark:group-hover:border-sky-400'
          }`}
        >
          {task.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />}
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className={`text-left font-display text-sm font-semibold leading-snug transition-colors hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:hover:text-sky-300 ${
              task.completed
                ? 'text-slate-400 line-through dark:text-slate-500'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {task.title}
          </button>

          <div className="flex shrink-0 items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <button
              type="button"
              onClick={() => onEdit(task)}
              aria-label={`Edit "${task.title}"`}
              title="Edit task"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-blue-900 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-sky-300"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              aria-label={`Delete "${task.title}"`}
              title="Delete task"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-slate-500 dark:hover:bg-red-950/60 dark:hover:text-red-400"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {!compact && task.description && (
          <p
            className={`mt-1 line-clamp-2 text-sm leading-relaxed ${
              task.completed
                ? 'text-slate-400 dark:text-slate-500'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {task.description}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          {/* Priority as unboxed text + icon */}
          <span className={`inline-flex items-center gap-1 ${priorityTone}`}>
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{task.priority}</span>
          </span>

          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>

          {/* Category as clean unboxed text with color swatch */}
          <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span
              className="h-2 w-2 rounded-xs shrink-0"
              style={{ backgroundColor: category?.color || '#64748B' }}
              aria-hidden="true"
            />
            <span>{category?.name || 'Other'}</span>
          </span>

          {task.dueDate && (
            <>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span
                className={`inline-flex items-center gap-1 font-mono-num ${
                  overdue
                    ? 'font-medium text-red-600 dark:text-red-400'
                    : dueSoon
                      ? 'font-medium text-sky-700 dark:text-sky-400'
                      : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {overdue ? (
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : task.dueTime ? (
                  <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {overdue ? `Overdue · ${dueLabel}` : dueLabel}
                </span>
              </span>
            </>
          )}

          {task.tags.length > 0 && (
            <>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span className="inline-flex flex-wrap items-center gap-2">
                {task.tags.map((tag) =>
                  onTagClick ? (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => onTagClick(tag)}
                      className="text-sky-700 transition-colors hover:text-blue-950 hover:underline dark:text-sky-400 dark:hover:text-sky-300"
                    >
                      #{tag}
                    </button>
                  ) : (
                    <span key={tag} className="text-slate-500 dark:text-slate-400">
                      #{tag}
                    </span>
                  ),
                )}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
