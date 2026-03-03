'use client';

import { useCallback } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { KanbanColumn, KanbanCard, TodoItem, ColumnId, Priority, Attachment } from '@/lib/types';
import { DEFAULT_COLUMNS, STORAGE_KEYS } from '@/lib/constants';
import { generateId } from '@/lib/utils';
import Header from './Header';
import KanbanBoard from '../kanban/KanbanBoard';
import Sidebar from '../sidebar/Sidebar';

export default function AppShell() {
  const [columns, setColumns] = useLocalStorage<KanbanColumn[]>(
    STORAGE_KEYS.COLUMNS,
    DEFAULT_COLUMNS
  );
  const [todos, setTodos] = useLocalStorage<TodoItem[]>(
    STORAGE_KEYS.TODOS,
    []
  );
  const [notes, setNotes] = useLocalStorage<string>(
    STORAGE_KEYS.NOTES,
    ''
  );

  const totalCards = columns.reduce((sum, col) => sum + col.cards.length, 0);

  const addCard = useCallback(
    (columnId: ColumnId, title: string, priority: Priority, attachments?: Attachment[]) => {
      const card: KanbanCard = {
        id: generateId(),
        title,
        priority,
        attachments: attachments && attachments.length > 0 ? attachments : undefined,
        createdAt: Date.now(),
      };
      setColumns((prev) =>
        prev.map((col) =>
          col.id === columnId ? { ...col, cards: [...col.cards, card] } : col
        )
      );
    },
    [setColumns]
  );

  const deleteCard = useCallback(
    (columnId: ColumnId, cardId: string) => {
      setColumns((prev) =>
        prev.map((col) =>
          col.id === columnId
            ? { ...col, cards: col.cards.filter((c) => c.id !== cardId) }
            : col
        )
      );
    },
    [setColumns]
  );

  const addAttachment = useCallback(
    (columnId: ColumnId, cardId: string, attachment: Attachment) => {
      setColumns((prev) =>
        prev.map((col) =>
          col.id === columnId
            ? {
                ...col,
                cards: col.cards.map((c) =>
                  c.id === cardId
                    ? { ...c, attachments: [...(c.attachments || []), attachment] }
                    : c
                ),
              }
            : col
        )
      );
    },
    [setColumns]
  );

  const updateCard = useCallback(
    (columnId: ColumnId, cardId: string, updates: Partial<KanbanCard>) => {
      setColumns((prev) =>
        prev.map((col) =>
          col.id === columnId
            ? {
                ...col,
                cards: col.cards.map((c) =>
                  c.id === cardId ? { ...c, ...updates } : c
                ),
              }
            : col
        )
      );
    },
    [setColumns]
  );

  const removeAttachment = useCallback(
    (columnId: ColumnId, cardId: string, attachmentId: string) => {
      setColumns((prev) =>
        prev.map((col) =>
          col.id === columnId
            ? {
                ...col,
                cards: col.cards.map((c) =>
                  c.id === cardId
                    ? {
                        ...c,
                        attachments: (c.attachments || []).filter(
                          (a) => a.id !== attachmentId
                        ),
                      }
                    : c
                ),
              }
            : col
        )
      );
    },
    [setColumns]
  );

  const addTodo = useCallback(
    (text: string) => {
      const todo: TodoItem = {
        id: generateId(),
        text,
        completed: false,
        createdAt: Date.now(),
      };
      setTodos((prev) => [...prev, todo]);
    },
    [setTodos]
  );

  const toggleTodo = useCallback(
    (id: string) => {
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
      );
    },
    [setTodos]
  );

  const deleteTodo = useCallback(
    (id: string) => {
      setTodos((prev) => prev.filter((t) => t.id !== id));
    },
    [setTodos]
  );

  return (
    <div
      className="h-screen flex flex-col"
      style={{ background: 'var(--color-surface-0)' }}
    >
      <Header totalCards={totalCards} />
      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 overflow-hidden">
          <KanbanBoard
            columns={columns}
            setColumns={setColumns}
            onAddCard={addCard}
            onDeleteCard={deleteCard}
            onUpdateCard={updateCard}
            onAddAttachment={addAttachment}
            onRemoveAttachment={removeAttachment}
          />
        </main>
        <Sidebar
          todos={todos}
          onAddTodo={addTodo}
          onToggleTodo={toggleTodo}
          onDeleteTodo={deleteTodo}
          notes={notes}
          onNotesChange={setNotes}
        />
      </div>
    </div>
  );
}
