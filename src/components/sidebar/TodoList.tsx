'use client';

import { useState } from 'react';
import { TodoItem } from '@/lib/types';
import TodoItemComponent from './TodoItemComponent';

interface TodoListProps {
  todos: TodoItem[];
  onAddTodo: (text: string) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
}

export default function TodoList({
  todos,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
}: TodoListProps) {
  const [input, setInput] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    onAddTodo(text);
    setInput('');
  }

  const completed = todos.filter((t) => t.completed).length;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <h3
          className="text-[11px] font-bold uppercase tracking-[0.15em] font-[family-name:var(--font-display)]"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Checklist
        </h3>
        {todos.length > 0 && (
          <span
            className="text-[10px] tabular-nums"
            style={{ color: 'var(--color-text-tertiary)' }}
          >
            {completed}/{todos.length}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-0.5 max-h-52 overflow-y-auto">
        {todos.map((todo) => (
          <TodoItemComponent
            key={todo.id}
            item={todo}
            onToggle={onToggleTodo}
            onDelete={onDeleteTodo}
          />
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="+ Add item..."
          className="input-field"
        />
      </form>
    </div>
  );
}
