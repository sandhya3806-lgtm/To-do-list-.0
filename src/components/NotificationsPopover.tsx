import React, { useEffect, useRef } from 'react';
import { AlertCircle, Bell, BellRing, Check, Clock, X } from 'lucide-react';
import { Task } from '../types/todo';
import { formatTaskDueLabel, isTaskOverdue } from '../utils/dateUtils';

interface NotificationsPopoverProps {
  isOpen: boolean;
  alertTasks: Task[];
  browserNotifPermission: NotificationPermission | 'unsupported';
  onRequestBrowserPermission: () => void;
  onToggleComplete: (taskId: string) => void;
  onSelectTask: (task: Task) => void;
  onClose: () => void;
}

export const NotificationsPopover: React.FC<NotificationsPopoverProps> = ({
  isOpen,
  alertTasks,
  browserNotifPermission,
  onRequestBrowserPermission,
  onToggleComplete,
  onSelectTask,
  onClose,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={panelRef}
      role="region"
      aria-label="Deadline notifications"
      className="absolute right-0 top-full z-40 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Deadline Reminders
          </h3>
          <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
            ({alertTasks.length})
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notifications"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {browserNotifPermission !== 'unsupported' && browserNotifPermission !== 'granted' && (
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-sky-50/70 px-4 py-2.5 dark:border-slate-800 dark:bg-sky-950/30">
          <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
            <BellRing className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <span>
              {browserNotifPermission === 'denied'
                ? 'Browser alerts blocked in settings'
                : 'Enable desktop deadline alerts'}
            </span>
          </div>
          {browserNotifPermission === 'default' && (
            <button
              type="button"
              onClick={onRequestBrowserPermission}
              className="rounded-md bg-blue-950 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-blue-900 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0"
            >
              Enable
            </button>
          )}
        </div>
      )}

      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
        {alertTasks.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              All clear for the next 24 hours
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              No overdue tasks or approaching deadlines right now.
            </p>
          </div>
        ) : (
          alertTasks.map((task) => {
            const overdue = isTaskOverdue(task);
            const dueLabel = formatTaskDueLabel(task.dueDate, task.dueTime);
            return (
              <div
                key={task.id}
                className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <button
                  type="button"
                  onClick={() => onToggleComplete(task.id)}
                  aria-label={`Complete "${task.title}"`}
                  title="Mark completed"
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-slate-300 text-transparent transition-colors hover:border-sky-500 hover:text-sky-500 dark:border-slate-600"
                >
                  <Check className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTask(task);
                    onClose();
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                    {task.title}
                  </p>
                  <p
                    className={`mt-0.5 flex items-center gap-1 text-xs font-mono-num ${
                      overdue
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-sky-700 dark:text-sky-400'
                    }`}
                  >
                    {overdue ? (
                      <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                    ) : (
                      <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                    )}
                    <span>{overdue ? `Overdue · ${dueLabel}` : `Due soon · ${dueLabel}`}</span>
                  </p>
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
