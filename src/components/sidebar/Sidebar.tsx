'use client';

import { TodoItem } from '@/lib/types';
import TodoList from './TodoList';
import NotesArea from './NotesArea';

interface SidebarProps {
  todos: TodoItem[];
  onAddTodo: (text: string) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  notes: string;
  onNotesChange: (notes: string) => void;
}

export default function Sidebar({
  todos,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  notes,
  onNotesChange,
}: SidebarProps) {
  return (
    <aside
      className="w-80 flex flex-col overflow-y-auto p-5 gap-6 animate-fade-up stagger-3"
      style={{
        background: 'var(--color-surface-0)',
        borderLeft: '1px solid var(--color-border)',
      }}
    >
      {/* Sidebar accent line */}
      <div
        className="absolute top-0 left-0 w-px h-full"
        style={{
          background: 'linear-gradient(180deg, var(--color-amber) 0%, transparent 40%)',
          opacity: 0.15,
        }}
      />

      <TodoList
        todos={todos}
        onAddTodo={onAddTodo}
        onToggleTodo={onToggleTodo}
        onDeleteTodo={onDeleteTodo}
      />

      <div style={{ borderTop: '1px solid var(--color-border)' }} />

      <NotesArea notes={notes} onNotesChange={onNotesChange} />
    </aside>
  );
}
