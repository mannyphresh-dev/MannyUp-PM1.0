'use client';

import { useState, useCallback } from 'react';
import {
  DndContext,
  DragOverlay,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable';
import { KanbanColumn as KanbanColumnType, KanbanCard as KanbanCardType, ColumnId, Priority, Attachment } from '@/lib/types';
import { COLUMN_COLORS, PRIORITY_CONFIG } from '@/lib/constants';
import KanbanColumn from './KanbanColumn';
import CardDetailModal from './CardDetailModal';

interface KanbanBoardProps {
  columns: KanbanColumnType[];
  setColumns: (columns: KanbanColumnType[] | ((prev: KanbanColumnType[]) => KanbanColumnType[])) => void;
  onAddCard: (columnId: ColumnId, title: string, priority: Priority, attachments: Attachment[]) => void;
  onDeleteCard: (columnId: ColumnId, cardId: string) => void;
  onUpdateCard: (columnId: ColumnId, cardId: string, updates: Partial<KanbanCardType>) => void;
  onAddAttachment: (columnId: ColumnId, cardId: string, attachment: Attachment) => void;
  onRemoveAttachment: (columnId: ColumnId, cardId: string, attachmentId: string) => void;
}

const STAGGER_CLASSES = ['stagger-1', 'stagger-2', 'stagger-3'];

export default function KanbanBoard({
  columns,
  setColumns,
  onAddCard,
  onDeleteCard,
  onUpdateCard,
  onAddAttachment,
  onRemoveAttachment,
}: KanbanBoardProps) {
  const [activeCard, setActiveCard] = useState<KanbanCardType | null>(null);
  const [activeColumnId, setActiveColumnId] = useState<ColumnId | null>(null);
  const [modalCard, setModalCard] = useState<{ card: KanbanCardType; columnId: ColumnId } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const findColumnByCardId = useCallback(
    (cardId: string): KanbanColumnType | undefined => {
      return columns.find((col) => col.cards.some((c) => c.id === cardId));
    },
    [columns]
  );

  function handleDragStart(event: DragStartEvent) {
    const { active } = event;
    const column = findColumnByCardId(active.id as string);
    if (column) {
      const card = column.cards.find((c) => c.id === active.id);
      if (card) {
        setActiveCard(card);
        setActiveColumnId(column.id);
      }
    }
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeColumn = findColumnByCardId(activeId);
    const overColumn = columns.find((col) => col.id === overId) || findColumnByCardId(overId);

    if (!activeColumn || !overColumn || activeColumn.id === overColumn.id) return;

    setColumns((prev) => {
      const activeCol = prev.find((c) => c.id === activeColumn.id)!;
      const overCol = prev.find((c) => c.id === overColumn.id)!;

      const activeCards = [...activeCol.cards];
      const overCards = [...overCol.cards];

      const activeIndex = activeCards.findIndex((c) => c.id === activeId);
      const [movedCard] = activeCards.splice(activeIndex, 1);

      const overCardIndex = overCards.findIndex((c) => c.id === overId);
      const insertIndex = overCardIndex >= 0 ? overCardIndex : overCards.length;

      overCards.splice(insertIndex, 0, movedCard);

      return prev.map((col) => {
        if (col.id === activeColumn.id) return { ...col, cards: activeCards };
        if (col.id === overColumn.id) return { ...col, cards: overCards };
        return col;
      });
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveCard(null);
    setActiveColumnId(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    const activeColumn = findColumnByCardId(activeId);
    const overColumn = columns.find((col) => col.id === overId) || findColumnByCardId(overId);

    if (!activeColumn || !overColumn) return;

    if (activeColumn.id === overColumn.id) {
      setColumns((prev) =>
        prev.map((col) => {
          if (col.id !== activeColumn.id) return col;
          const oldIndex = col.cards.findIndex((c) => c.id === activeId);
          const newIndex = col.cards.findIndex((c) => c.id === overId);
          if (oldIndex === -1 || newIndex === -1) return col;
          return { ...col, cards: arrayMove(col.cards, oldIndex, newIndex) };
        })
      );
    }
  }

  function handleCardClick(card: KanbanCardType, columnId: ColumnId) {
    setModalCard({ card, columnId });
  }

  // Get fresh card data for modal (so it updates when fields change)
  let freshModalCard: KanbanCardType | null = null;
  let freshModalColumnId: ColumnId | null = null;
  if (modalCard) {
    for (const col of columns) {
      const found = col.cards.find((c) => c.id === modalCard.card.id);
      if (found) {
        freshModalCard = found;
        freshModalColumnId = col.id;
        break;
      }
    }
  }

  const overlayAccent = activeColumnId ? COLUMN_COLORS[activeColumnId] : 'var(--color-amber)';
  const showOverlayPriority = activeCard?.priority && activeCard.priority !== 'none';
  const overlayPriorityCfg = activeCard?.priority ? PRIORITY_CONFIG[activeCard.priority] : null;
  const overlayAttachmentCount = activeCard?.attachments?.length || 0;

  return (
    <div className="h-full p-6 overflow-x-auto">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 h-full">
          {columns.map((column, i) => (
            <KanbanColumn
              key={column.id}
              column={column}
              onAddCard={onAddCard}
              onDeleteCard={onDeleteCard}
              onAddAttachment={onAddAttachment}
              onCardClick={handleCardClick}
              staggerClass={STAGGER_CLASSES[i] || ''}
            />
          ))}
        </div>

        <DragOverlay>
          {activeCard ? (
            <div
              className="rounded-lg w-72 overflow-hidden relative"
              style={{
                background: 'var(--color-surface-2)',
                border: `1.5px solid ${overlayAccent}`,
                boxShadow: '0 0 20px rgba(226, 183, 20, 0.15), 0 8px 32px rgba(0, 0, 0, 0.5)',
                transform: 'rotate(1.5deg) scale(1.03)',
              }}
            >
              <div
                className="absolute left-0 top-0 bottom-0 w-[3px]"
                style={{ background: overlayAccent, opacity: 0.7 }}
              />
              <div className="pl-3.5 pr-3 py-2.5">
                <p
                  className="text-[13px] leading-snug"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {activeCard.title}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  {showOverlayPriority && overlayPriorityCfg && (
                    <span
                      className="priority-badge"
                      style={{
                        color: overlayPriorityCfg.color,
                        background: `color-mix(in srgb, ${overlayPriorityCfg.color} 12%, transparent)`,
                        border: `1px solid color-mix(in srgb, ${overlayPriorityCfg.color} 20%, transparent)`,
                      }}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full inline-block"
                        style={{ background: overlayPriorityCfg.color }}
                      />
                      {overlayPriorityCfg.label}
                    </span>
                  )}
                  {overlayAttachmentCount > 0 && (
                    <span
                      className="text-[10px] tabular-nums"
                      style={{ color: 'var(--color-text-secondary)' }}
                    >
                      📎 {overlayAttachmentCount}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Card detail modal */}
      {modalCard && freshModalCard && freshModalColumnId && (
        <CardDetailModal
          card={freshModalCard}
          columnId={freshModalColumnId}
          onClose={() => setModalCard(null)}
          onUpdateCard={onUpdateCard}
          onAddAttachment={onAddAttachment}
          onRemoveAttachment={onRemoveAttachment}
        />
      )}
    </div>
  );
}
