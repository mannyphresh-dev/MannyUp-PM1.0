import { KanbanColumn, ColumnId, Priority } from './types';

export const DEFAULT_COLUMNS: KanbanColumn[] = [
  { id: 'todo', title: 'Todo', cards: [] },
  { id: 'in-progress', title: 'In Progress', cards: [] },
  { id: 'complete', title: 'Complete', cards: [] },
];

export const STORAGE_KEYS = {
  COLUMNS: 'mannyup-kanban-columns',
  TODOS: 'mannyup-todos',
  NOTES: 'mannyup-notes',
} as const;

export const COLUMN_COLORS: Record<ColumnId, string> = {
  'todo': 'var(--color-amber)',
  'in-progress': '#6BA3BE',
  'complete': 'var(--color-sage)',
};

export const PRIORITY_CONFIG: Record<Priority, { label: string; color: string }> = {
  urgent: { label: 'Urgent', color: '#E25C5C' },
  high: { label: 'High', color: '#E2913A' },
  medium: { label: 'Medium', color: '#E2B714' },
  low: { label: 'Low', color: '#6BA3BE' },
  none: { label: 'None', color: 'var(--color-text-tertiary)' },
};

export const ACCEPTED_FILE_TYPES = '.pdf,.doc,.docx,.txt';
export const MAX_FILE_SIZE = 500 * 1024; // 500KB
