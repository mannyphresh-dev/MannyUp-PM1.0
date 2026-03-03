'use client';

import { TodoItem } from '@/lib/types';

interface TodoItemComponentProps {
  item: TodoItem;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function TodoItemComponent({
  item,
  onToggle,
  onDelete,
}: TodoItemComponentProps) {
  return (
    <div className="group flex items-center gap-2.5 py-1.5 px-1 rounded-md transition-colors duration-150 hover:bg-[var(--color-surface-2)]">
      {/* Circular checkbox */}
      <button
        onClick={() => onToggle(item.id)}
        className="checkbox-custom"
        data-checked={item.completed}
      >
        {item.completed && (
          <svg
            className="w-2.5 h-2.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="var(--color-surface-0)"
            strokeWidth={3.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      <span
        className="flex-1 text-[13px] truncate transition-all duration-200"
        style={{
          color: item.completed ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)',
          textDecoration: item.completed ? 'line-through' : 'none',
          textDecorationColor: item.completed ? 'var(--color-text-tertiary)' : undefined,
        }}
      >
        {item.text}
      </span>

      <button
        onClick={() => onDelete(item.id)}
        className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-[11px] px-1 cursor-pointer"
        style={{ color: 'var(--color-text-tertiary)' }}
        onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-danger)')}
        onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-tertiary)')}
      >
        ✕
      </button>
    </div>
  );
}
