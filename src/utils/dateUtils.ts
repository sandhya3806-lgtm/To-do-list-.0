import { DayActivity, Task } from '../types/todo';

export function toLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToDateString(dateStr: string, offsetDays: number): string {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return toLocalDateString();
  const next = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate() + offsetDays);
  return toLocalDateString(next);
}

export function isValidDateString(dateStr: string): boolean {
  if (!dateStr) return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const dt = new Date(year, month - 1, day);
  return dt.getFullYear() === year && dt.getMonth() === month - 1 && dt.getDate() === day;
}

export function isValidTimeString(timeStr: string): boolean {
  if (!timeStr) return false;
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(timeStr);
  return Boolean(match);
}

export function parseLocalDate(dateStr: string): Date | null {
  if (!isValidDateString(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

export function parseTaskDueDateTime(dueDate: string, dueTime: string): Date | null {
  if (!isValidDateString(dueDate)) return null;
  const [y, m, d] = dueDate.split('-').map(Number);
  if (dueTime && isValidTimeString(dueTime)) {
    const [hh, mm] = dueTime.split(':').map(Number);
    return new Date(y, m - 1, d, hh, mm, 0, 0);
  }
  return new Date(y, m - 1, d, 23, 59, 59, 999);
}

export function isTaskOverdue(task: Task, now: Date = new Date()): boolean {
  if (task.completed) return false;
  if (!task.dueDate || !isValidDateString(task.dueDate)) return false;

  const todayStr = toLocalDateString(now);
  if (task.dueTime && isValidTimeString(task.dueTime)) {
    const dueDt = parseTaskDueDateTime(task.dueDate, task.dueTime);
    return dueDt ? dueDt.getTime() < now.getTime() : false;
  }

  return task.dueDate < todayStr;
}

export function isTaskDueToday(task: Task, now: Date = new Date()): boolean {
  if (!task.dueDate || !isValidDateString(task.dueDate)) return false;
  return task.dueDate === toLocalDateString(now);
}

export function isTaskUpcoming(task: Task, now: Date = new Date()): boolean {
  if (task.completed) return false;
  if (!task.dueDate || !isValidDateString(task.dueDate)) return false;
  return task.dueDate > toLocalDateString(now);
}

export function isTaskDueSoon(task: Task, now: Date = new Date(), hoursWindow = 24): boolean {
  if (task.completed) return false;
  if (!task.dueDate || !isValidDateString(task.dueDate)) return false;
  if (isTaskOverdue(task, now)) return false;

  const dueDt = parseTaskDueDateTime(task.dueDate, task.dueTime);
  if (!dueDt) return false;
  const diffMs = dueDt.getTime() - now.getTime();
  return diffMs >= 0 && diffMs <= hoursWindow * 60 * 60 * 1000;
}

export function getGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatFullDisplayDate(now: Date = new Date()): { weekday: string; fullDate: string } {
  const weekday = now.toLocaleDateString('en-US', { weekday: 'long' });
  const fullDate = now.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  return { weekday, fullDate };
}

export function formatTaskDueLabel(dueDate: string, dueTime: string, now: Date = new Date()): string {
  if (!dueDate || !isValidDateString(dueDate)) return 'No due date';
  const todayStr = toLocalDateString(now);
  const tomorrowStr = addDaysToDateString(todayStr, 1);
  const yesterdayStr = addDaysToDateString(todayStr, -1);

  let dateLabel = '';
  if (dueDate === todayStr) {
    dateLabel = 'Today';
  } else if (dueDate === tomorrowStr) {
    dateLabel = 'Tomorrow';
  } else if (dueDate === yesterdayStr) {
    dateLabel = 'Yesterday';
  } else {
    const parsed = parseLocalDate(dueDate);
    if (parsed) {
      const sameYear = parsed.getFullYear() === now.getFullYear();
      dateLabel = parsed.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        ...(sameYear ? {} : { year: 'numeric' }),
      });
    }
  }

  if (dueTime && isValidTimeString(dueTime)) {
    const [hh, mm] = dueTime.split(':').map(Number);
    const timeDt = new Date(2026, 0, 1, hh, mm);
    const formattedTime = timeDt.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
    return `${dateLabel}, ${formattedTime}`;
  }

  return dateLabel;
}

export function getLast7DaysActivity(tasks: Task[], now: Date = new Date()): DayActivity[] {
  const todayStr = toLocalDateString(now);
  const days: DayActivity[] = [];

  for (let i = 6; i >= 0; i--) {
    const dateStr = addDaysToDateString(todayStr, -i);
    const parsed = parseLocalDate(dateStr)!;
    const shortDay = parsed.toLocaleDateString('en-US', { weekday: 'short' });
    const label = parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    const completedCount = tasks.filter((t) => {
      if (!t.completed || !t.completedAt) return false;
      const completedDate = new Date(t.completedAt);
      if (Number.isNaN(completedDate.getTime())) return false;
      return toLocalDateString(completedDate) === dateStr;
    }).length;

    days.push({
      dateStr,
      shortDay,
      label,
      completedCount,
      isToday: dateStr === todayStr,
    });
  }

  return days;
}

export interface CalendarCell {
  dateStr: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
}

export function getMonthCalendarCells(year: number, monthIndex: number, now: Date = new Date()): CalendarCell[] {
  const firstDayOfMonth = new Date(year, monthIndex, 1);
  const startWeekday = firstDayOfMonth.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const todayStr = toLocalDateString(now);

  const cells: CalendarCell[] = [];

  // Leading days from previous month
  const prevMonthDays = new Date(year, monthIndex, 0).getDate();
  for (let i = startWeekday - 1; i >= 0; i--) {
    const d = new Date(year, monthIndex - 1, prevMonthDays - i);
    cells.push({
      dateStr: toLocalDateString(d),
      dayNumber: d.getDate(),
      isCurrentMonth: false,
      isToday: toLocalDateString(d) === todayStr,
    });
  }

  // Days of current month
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, monthIndex, day);
    cells.push({
      dateStr: toLocalDateString(d),
      dayNumber: day,
      isCurrentMonth: true,
      isToday: toLocalDateString(d) === todayStr,
    });
  }

  // Trailing days to complete 42 cells (6 weeks) or 35 cells (5 weeks)
  const totalNeeded = cells.length <= 35 ? 35 : 42;
  let nextDay = 1;
  while (cells.length < totalNeeded) {
    const d = new Date(year, monthIndex + 1, nextDay++);
    cells.push({
      dateStr: toLocalDateString(d),
      dayNumber: d.getDate(),
      isCurrentMonth: false,
      isToday: toLocalDateString(d) === todayStr,
    });
  }

  return cells;
}
