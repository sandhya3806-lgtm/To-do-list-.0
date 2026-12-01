import React from 'react';
import { Plus, RotateCcw } from 'lucide-react';

interface EmptyStateIllustrationProps {
  variant?: 'tasks' | 'search' | 'caught-up' | 'calendar';
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
}

export const EmptyStateIllustration: React.FC<EmptyStateIllustrationProps> = ({
  variant = 'tasks',
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex h-28 w-28 items-center justify-center">
        {variant === 'search' ? (
          <svg
            viewBox="0 0 120 120"
            fill="none"
            className="h-28 w-28"
            aria-hidden="true"
          >
            <circle
              cx="54"
              cy="54"
              r="34"
              className="fill-sky-50 stroke-sky-200 dark:fill-sky-950/50 dark:stroke-sky-800"
              strokeWidth="2"
            />
            <circle
              cx="54"
              cy="54"
              r="22"
              className="fill-white stroke-blue-900 dark:fill-slate-900 dark:stroke-sky-400"
              strokeWidth="2.5"
            />
            <line
              x1="70"
              y1="70"
              x2="92"
              y2="92"
              className="stroke-blue-900 dark:stroke-sky-400"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line
              x1="45"
              y1="54"
              x2="63"
              y2="54"
              className="stroke-sky-500 dark:stroke-sky-400"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        ) : variant === 'caught-up' ? (
          <svg
            viewBox="0 0 120 120"
            fill="none"
            className="h-28 w-28"
            aria-hidden="true"
          >
            <rect
              x="22"
              y="22"
              width="76"
              height="76"
              rx="18"
              className="fill-sky-50 stroke-sky-200 dark:fill-sky-950/50 dark:stroke-sky-800"
              strokeWidth="2"
            />
            <circle
              cx="60"
              cy="60"
              r="24"
              className="fill-white stroke-blue-900 dark:fill-slate-900 dark:stroke-sky-400"
              strokeWidth="2.5"
            />
            <path
              d="M49 60.5L56.5 68L72 52"
              className="stroke-sky-500 dark:stroke-sky-400"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : variant === 'calendar' ? (
          <svg
            viewBox="0 0 120 120"
            fill="none"
            className="h-28 w-28"
            aria-hidden="true"
          >
            <rect
              x="20"
              y="28"
              width="80"
              height="72"
              rx="14"
              className="fill-sky-50 stroke-sky-200 dark:fill-sky-950/50 dark:stroke-sky-800"
              strokeWidth="2"
            />
            <path
              d="M20 46H100"
              className="stroke-blue-900 dark:stroke-sky-400"
              strokeWidth="2.5"
            />
            <line
              x1="42"
              y1="20"
              x2="42"
              y2="34"
              className="stroke-blue-900 dark:stroke-sky-400"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <line
              x1="78"
              y1="20"
              x2="78"
              y2="34"
              className="stroke-blue-900 dark:stroke-sky-400"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <rect
              x="36"
              y="58"
              width="14"
              height="14"
              rx="4"
              className="fill-sky-400/70 dark:fill-sky-500/50"
            />
            <rect
              x="56"
              y="58"
              width="28"
              height="6"
              rx="3"
              className="fill-blue-900/20 dark:fill-slate-700"
            />
            <rect
              x="56"
              y="68"
              width="18"
              height="4"
              rx="2"
              className="fill-blue-900/15 dark:fill-slate-700"
            />
          </svg>
        ) : (
          <svg
            viewBox="0 0 120 120"
            fill="none"
            className="h-28 w-28"
            aria-hidden="true"
          >
            <rect
              x="24"
              y="18"
              width="72"
              height="84"
              rx="14"
              className="fill-sky-50 stroke-sky-200 dark:fill-sky-950/50 dark:stroke-sky-800"
              strokeWidth="2"
            />
            <rect
              x="36"
              y="36"
              width="14"
              height="14"
              rx="4"
              className="fill-white stroke-blue-900 dark:fill-slate-900 dark:stroke-sky-400"
              strokeWidth="2"
            />
            <path
              d="M39.5 43L42.5 46L47 40"
              className="stroke-sky-500 dark:stroke-sky-400"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="58"
              y="40"
              width="26"
              height="6"
              rx="3"
              className="fill-blue-900 dark:fill-slate-300"
            />
            <rect
              x="36"
              y="60"
              width="14"
              height="14"
              rx="4"
              className="fill-white stroke-sky-400 dark:fill-slate-900 dark:stroke-sky-600"
              strokeWidth="2"
            />
            <rect
              x="58"
              y="64"
              width="22"
              height="6"
              rx="3"
              className="fill-sky-300 dark:fill-slate-600"
            />
            <rect
              x="36"
              y="82"
              width="48"
              height="5"
              rx="2.5"
              className="fill-slate-200 dark:fill-slate-700"
            />
          </svg>
        )}
      </div>

      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        {description}
      </p>

      {(actionLabel || secondaryLabel) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 whitespace-nowrap shrink-0"
            >
              {variant === 'search' ? (
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{actionLabel}</span>
            </button>
          )}
          {secondaryLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <span>{secondaryLabel}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
